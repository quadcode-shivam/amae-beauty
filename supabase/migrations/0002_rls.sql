create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.contact_messages enable row level security;
alter table public.admin_users enable row level security;

-- Catalogue: anyone reads active products, admins manage everything.
create policy "public reads active products" on public.products
  for select using (active or public.is_admin());
create policy "admin writes products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public reads variants of active products" on public.product_variants
  for select using (
    public.is_admin()
    or exists (select 1 from public.products p where p.id = product_id and p.active)
  );
create policy "admin writes variants" on public.product_variants
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Orders hold personal data: no public access at all. Admins may only read;
-- every change goes through the functions in 0003.
create policy "admin reads orders" on public.orders
  for select to authenticated using (public.is_admin());
create policy "admin reads order items" on public.order_items
  for select to authenticated using (public.is_admin());
create policy "admin reads messages" on public.contact_messages
  for select to authenticated using (public.is_admin());
create policy "admin sees own membership" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- Table privileges (RLS above still applies on top of these).
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products, public.product_variants to anon, authenticated;
grant insert, update, delete on public.products, public.product_variants to authenticated;
revoke all on public.orders, public.order_items, public.contact_messages, public.admin_users from anon, authenticated;
grant select on public.orders, public.order_items, public.contact_messages, public.admin_users to authenticated;
grant all on all tables in schema public to service_role;
grant usage on all sequences in schema public to service_role;
