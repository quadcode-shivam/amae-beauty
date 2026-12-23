-- All stock movement lives here. Each function runs in one transaction.
-- Lock order is always: order rows first, then variant rows sorted by id,
-- so two concurrent calls cannot deadlock each other.

-- Creates a pending order and reserves stock atomically.
-- p_customer: {name,email,phone,address}  p_items: [{variant_id,quantity}]
-- Prices are read here from the database; the client never supplies them.
create or replace function public.create_order(p_customer jsonb, p_items jsonb, p_ttl_minutes int default 15)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_line record;
  v_variant record;
  v_subtotal numeric(10,2) := 0;
  v_discount numeric(10,2) := 0;
  v_lines jsonb := '[]'::jsonb;
  v_order public.orders;
  v_email text := lower(trim(p_customer->>'email'));
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  for v_line in
    select (e->>'variant_id')::uuid as variant_id, sum((e->>'quantity')::int)::int as quantity
    from jsonb_array_elements(p_items) e
    group by 1 order by 1
  loop
    if v_line.quantity is null or v_line.quantity < 1 or v_line.quantity > 10 then
      raise exception 'BAD_QUANTITY';
    end if;

    select v.id, v.product_id, v.shade_name, v.price, v.stock_quantity, p.name as product_name
      into v_variant
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where v.id = v_line.variant_id and p.active
       for update of v;          -- concurrent buyers of this variant wait here

    if not found then
      raise exception 'UNAVAILABLE:%', v_line.variant_id;
    end if;
    if v_variant.stock_quantity < v_line.quantity then
      raise exception 'OUT_OF_STOCK:%:%', v_line.variant_id, v_variant.stock_quantity;
    end if;

    update public.product_variants
       set stock_quantity = stock_quantity - v_line.quantity
     where id = v_line.variant_id;

    v_subtotal := v_subtotal + v_variant.price * v_line.quantity;
    v_lines := v_lines || jsonb_build_object(
      'product_id', v_variant.product_id, 'variant_id', v_variant.id,
      'product_name', v_variant.product_name, 'shade_name', v_variant.shade_name,
      'quantity', v_line.quantity, 'unit_price', v_variant.price);
  end loop;

  -- 15% off the first order, as promised by the announcement bar.
  if not exists (
    select 1 from public.orders o
     where lower(o.customer_email) = v_email
       and (o.payment_status in ('paid','refund_required')
            or (o.payment_status = 'pending' and o.stock_held))
  ) then
    v_discount := round(v_subtotal * 0.15, 2);
  end if;

  insert into public.orders (customer_name, customer_email, customer_phone, shipping_address,
                             subtotal, discount, total_amount, expires_at)
  values (p_customer->>'name', v_email, p_customer->>'phone', p_customer->'address',
          v_subtotal, v_discount, v_subtotal - v_discount,
          now() + make_interval(mins => p_ttl_minutes))
  returning * into v_order;

  insert into public.order_items (order_id, product_id, variant_id, product_name, shade_name, quantity, unit_price)
  select v_order.id, x.product_id, x.variant_id, x.product_name, x.shade_name, x.quantity, x.unit_price
    from jsonb_to_recordset(v_lines) as x(product_id uuid, variant_id uuid, product_name text,
                                          shade_name text, quantity int, unit_price numeric);

  return jsonb_build_object('id', v_order.id, 'access_token', v_order.access_token,
    'order_number', v_order.order_number, 'total_amount', v_order.total_amount);
end $$;

-- Internal: put the units of the given orders back on the shelf.
create or replace function public.restock_orders(p_order_ids uuid[])
returns void language plpgsql security definer set search_path = public as $$
begin
  perform 1 from public.product_variants
    where id in (select variant_id from public.order_items where order_id = any(p_order_ids))
    order by id for update;

  update public.product_variants v
     set stock_quantity = v.stock_quantity + q.quantity
    from (select variant_id, sum(quantity)::int as quantity
            from public.order_items where order_id = any(p_order_ids)
           group by variant_id) q
   where v.id = q.variant_id;
end $$;

-- Payment failed or was cancelled: release the reservation. Safe to call twice.
create or replace function public.release_order(p_order_id uuid, p_reason text default 'cancelled')
returns boolean language plpgsql security definer set search_path = public as $$
declare v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or not v_order.stock_held or v_order.payment_status <> 'pending' then
    return false;
  end if;
  perform public.restock_orders(array[p_order_id]);
  update public.orders
     set stock_held = false, order_status = 'cancelled', expires_at = null,
         payment_status = case when p_reason = 'failed' then 'failed' else 'cancelled' end
   where id = p_order_id;
  return true;
end $$;

-- Releases reservations whose payment window has passed.
create or replace function public.release_expired_orders()
returns integer language plpgsql security definer set search_path = public as $$
declare v_ids uuid[];
begin
  select array_agg(id) into v_ids from (
    select id from public.orders
     where stock_held and payment_status = 'pending' and expires_at < now()
     for update skip locked
  ) s;
  if v_ids is null then return 0; end if;
  perform public.restock_orders(v_ids);
  update public.orders
     set stock_held = false, payment_status = 'cancelled', order_status = 'cancelled', expires_at = null
   where id = any(v_ids);
  return cardinality(v_ids);
end $$;

-- Call ONLY after the server has verified the payment signature. Idempotent.
-- Returns the resulting payment_status.
create or replace function public.mark_order_paid(p_order_id uuid, p_payment_id text)
returns text language plpgsql security definer set search_path = public as $$
declare
  v_order public.orders;
  v_short boolean;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.payment_status in ('paid','refund_required') then
    return v_order.payment_status;
  end if;

  if not v_order.stock_held then
    -- Money arrived after the reservation was released. Try to reserve again.
    perform 1 from public.product_variants
      where id in (select variant_id from public.order_items where order_id = p_order_id)
      order by id for update;
    select exists (
      select 1 from public.order_items i join public.product_variants v on v.id = i.variant_id
       where i.order_id = p_order_id and v.stock_quantity < i.quantity
    ) into v_short;

    if v_short or v_order.cancelled_by_admin then
      update public.orders
         set payment_status = 'refund_required', order_status = 'cancelled', payment_id = p_payment_id
       where id = p_order_id;
      return 'refund_required';
    end if;

    update public.product_variants v
       set stock_quantity = v.stock_quantity - i.quantity
      from public.order_items i
     where i.order_id = p_order_id and v.id = i.variant_id;
  end if;

  update public.orders
     set payment_status = 'paid', order_status = 'pending', stock_held = true,
         expires_at = null, payment_id = p_payment_id
   where id = p_order_id;
  return 'paid';
end $$;

-- Admin fulfilment updates. Checks the caller's own session, not a client flag.
create or replace function public.admin_set_order_status(p_order_id uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
declare v_order public.orders;
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.order_status = 'cancelled' then raise exception 'ALREADY_CANCELLED'; end if;

  if p_status = 'cancelled' then
    if v_order.order_status = 'delivered' then raise exception 'ALREADY_DELIVERED'; end if;
    if v_order.stock_held then perform public.restock_orders(array[p_order_id]); end if;
    update public.orders
       set order_status = 'cancelled', stock_held = false, cancelled_by_admin = true, expires_at = null,
           payment_status = case when payment_status = 'paid' then 'refund_required' else 'cancelled' end
     where id = p_order_id;
    return;
  end if;

  if p_status <> 'pending' and v_order.payment_status <> 'paid' then
    raise exception 'NOT_PAID';
  end if;
  update public.orders set order_status = p_status where id = p_order_id;
end $$;

-- Functions are executable by everyone by default in Postgres; lock them down.
revoke execute on function public.create_order(jsonb, jsonb, int) from public, anon, authenticated;
revoke execute on function public.restock_orders(uuid[]) from public, anon, authenticated;
revoke execute on function public.release_order(uuid, text) from public, anon, authenticated;
revoke execute on function public.release_expired_orders() from public, anon, authenticated;
revoke execute on function public.mark_order_paid(uuid, text) from public, anon, authenticated;
revoke execute on function public.admin_set_order_status(uuid, text) from public, anon;
grant execute on function public.create_order(jsonb, jsonb, int) to service_role;
grant execute on function public.release_order(uuid, text) to service_role;
grant execute on function public.release_expired_orders() to service_role;
grant execute on function public.mark_order_paid(uuid, text) to service_role;
grant execute on function public.admin_set_order_status(uuid, text) to authenticated;
grant execute on function public.is_admin() to anon, authenticated, service_role;
