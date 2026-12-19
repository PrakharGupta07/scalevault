-- Colour (and other) options for a product.
-- A product with no rows here sells as before. With rows, the shopper must
-- pick one, each option keeps its own stock and photos, and products.stock_qty
-- holds the total across options.
create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null,                       -- e.g. 'Matte Black'
  swatch text,                              -- CSS colour for the swatch, e.g. '#111111'
  stock_qty integer not null default 0 check (stock_qty >= 0),
  images text[] not null default '{}',      -- photos for this option; falls back to the product's
  position integer not null default 0,
  created_at timestamptz not null default now(),
  unique (product_id, name)
);

create index if not exists product_variants_product_idx on product_variants (product_id, position);

alter table product_variants enable row level security;

drop policy if exists "product_variants: public read active" on product_variants;
create policy "product_variants: public read active" on product_variants
  for select using (
    exists (select 1 from products p where p.id = product_id and (p.status = 'active' or is_admin()))
  );

drop policy if exists "product_variants: admin write" on product_variants;
create policy "product_variants: admin write" on product_variants
  for all using (is_admin()) with check (is_admin());

-- Remember which option was bought.
alter table order_items add column if not exists variant_id uuid references product_variants(id) on delete set null;
alter table order_items add column if not exists variant_name_snapshot text;

-- After a paid order: take stock from the option and from the product total.
create or replace function decrement_variant_stock(p_variant_id uuid, p_qty integer)
returns void as $$
declare
  v_product uuid;
begin
  update product_variants
  set stock_qty = greatest(stock_qty - p_qty, 0)
  where id = p_variant_id
  returning product_id into v_product;

  if v_product is not null then
    perform decrement_stock(v_product, p_qty);
  end if;
end;
$$ language plpgsql security definer set search_path = public;
