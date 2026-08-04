-- ============================================
-- BizSuite: Purchasing Module — Supabase Schema
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================

create table if not exists shop_purchases (
  id uuid primary key default gen_random_uuid(),
  supplier_name text not null,
  product_id uuid references shop_products(id) on delete set null,
  product_name text,           -- snapshot, in case product is later deleted
  quantity integer not null,
  unit_cost numeric not null default 0,
  total numeric not null default 0,
  created_at timestamptz default now()
);

-- Enable Row Level Security (matches your other shop_ tables)
alter table shop_purchases enable row level security;

-- Allow logged-in users to read/write purchases
-- (Adjust this policy to match whatever policy style your other tables use)
create policy "Allow authenticated read" on shop_purchases
  for select using (auth.role() = 'authenticated');

create policy "Allow authenticated insert" on shop_purchases
  for insert with check (auth.role() = 'authenticated');

create policy "Allow authenticated delete" on shop_purchases
  for delete using (auth.role() = 'authenticated');
