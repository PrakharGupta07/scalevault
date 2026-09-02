-- ScaleVault database schema
-- Run this once in the Supabase SQL Editor (Project → SQL Editor → New query).

-- ─────────────────────────────────────────────────────────────────────────
-- Profiles (extends auth.users with a role for admin access control)
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "profiles: read own" on profiles
  for select using (auth.uid() = id);

create policy "profiles: update own" on profiles
  for update using (auth.uid() = id);

-- Auto-create a profile row whenever a new auth user signs up
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Helper used inside RLS policies to check for admin role
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer set search_path = public stable;

-- ─────────────────────────────────────────────────────────────────────────
-- Catalog: brands, categories, products
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  tagline text default '',
  description text default '',
  accent_color text not null default '#d4a24e',
  logo_url text,
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text default '',
  created_at timestamptz not null default now()
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references brands(id) on delete set null,
  category_id uuid references categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  scale text not null default '1:64',
  description text default '',
  story_blurb text default '',
  price integer not null check (price >= 0),
  compare_at_price integer,
  stock_qty integer not null default 0 check (stock_qty >= 0),
  images text[] not null default '{}',
  is_featured boolean not null default false,
  is_limited_edition boolean not null default false,
  status text not null default 'draft' check (status in ('active', 'draft', 'sold_out')),
  created_at timestamptz not null default now()
);

alter table brands enable row level security;
alter table categories enable row level security;
alter table products enable row level security;

create policy "brands: public read" on brands for select using (true);
create policy "categories: public read" on categories for select using (true);
create policy "products: public read active" on products
  for select using (status = 'active' or is_admin());

create policy "brands: admin write" on brands for all using (is_admin()) with check (is_admin());
create policy "categories: admin write" on categories for all using (is_admin()) with check (is_admin());
create policy "products: admin write" on products for all using (is_admin()) with check (is_admin());

-- Atomically decrement stock after a paid order; auto-marks sold_out at 0.
-- Called from the payment-verification and webhook route handlers via the
-- service-role client (security definer so it can run regardless of RLS).
create or replace function decrement_stock(p_product_id uuid, p_qty integer)
returns void as $$
begin
  update products
  set stock_qty = greatest(stock_qty - p_qty, 0),
      status = case when stock_qty - p_qty <= 0 then 'sold_out' else status end
  where id = p_product_id;
end;
$$ language plpgsql security definer set search_path = public;

-- ─────────────────────────────────────────────────────────────────────────
-- Customer addresses
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  label text default 'Home',
  full_name text not null,
  phone text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[0-9]{6}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

alter table customer_addresses enable row level security;

create policy "addresses: own read" on customer_addresses
  for select using (auth.uid() = customer_id);
create policy "addresses: own write" on customer_addresses
  for all using (auth.uid() = customer_id) with check (auth.uid() = customer_id);

-- ─────────────────────────────────────────────────────────────────────────
-- Orders
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text not null,
  shipping_address jsonb not null,
  subtotal integer not null,
  shipping_fee integer not null default 0,
  total integer not null,
  status text not null default 'pending_payment' check (
    status in ('pending_payment', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refund_requested', 'refunded')
  ),
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name_snapshot text not null,
  price_snapshot integer not null,
  qty integer not null check (qty > 0)
);

alter table orders enable row level security;
alter table order_items enable row level security;

create policy "orders: own or admin read" on orders
  for select using (auth.uid() = customer_id or is_admin());
create policy "orders: admin write" on orders
  for update using (is_admin()) with check (is_admin());
-- Inserts happen via the service-role key from the create-order API route,
-- which bypasses RLS — no public insert policy is needed.

create policy "order_items: own or admin read" on order_items
  for select using (
    exists (
      select 1 from orders
      where orders.id = order_items.order_id
      and (orders.customer_id = auth.uid() or is_admin())
    )
  );

-- ─────────────────────────────────────────────────────────────────────────
-- Storage bucket for product images (create via Dashboard → Storage, or here)
-- ─────────────────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product-images: public read"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "product-images: admin write"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and is_admin());

create policy "product-images: admin update"
  on storage.objects for update
  using (bucket_id = 'product-images' and is_admin());

create policy "product-images: admin delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and is_admin());

-- ─────────────────────────────────────────────────────────────────────────
-- To make your account an admin after signing up on the site, run:
--   update profiles set role = 'admin' where id = '<your-auth-user-id>';
-- Find your user id in Authentication → Users in the Supabase dashboard.
-- ─────────────────────────────────────────────────────────────────────────
