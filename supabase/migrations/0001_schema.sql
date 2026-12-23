create extension if not exists pgcrypto;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  category text not null default 'makeup',
  base_price numeric(10,2) not null check (base_price > 0),
  images text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  shade_name text not null,
  shade_hex text not null default '#b5655a' check (shade_hex ~ '^#[0-9a-fA-F]{6}$'),
  sku text not null unique,
  price numeric(10,2) not null check (price > 0),
  -- last line of defence: the database itself refuses negative stock
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  image_url text,
  swatch_image_url text,
  position integer not null default 1000, -- display order; new shades go last
  created_at timestamptz not null default now()
);
create index on public.product_variants (product_id);

create sequence public.order_number_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default 'AM-' || nextval('public.order_number_seq'),
  -- secret needed by the buyer to view or cancel the order
  access_token uuid not null default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  total_amount numeric(10,2) not null,
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','failed','cancelled','refund_required')),
  order_status text not null default 'pending'
    check (order_status in ('pending','processing','shipped','delivered','cancelled')),
  payment_provider text not null default 'razorpay',
  payment_provider_id text unique,
  payment_id text,
  stock_held boolean not null default true,
  cancelled_by_admin boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.orders (created_at desc);
create index on public.orders (expires_at) where stock_held and payment_status = 'pending';
create index on public.orders (lower(customer_email));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  variant_id uuid not null references public.product_variants(id),
  product_name text not null,
  shade_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null
);
create index on public.order_items (order_id);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
