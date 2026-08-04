-- ============================================
-- Shop Management System — Complete Supabase Schema
-- Run this ONCE in Supabase Dashboard → SQL Editor
-- Safe to re-run: uses IF NOT EXISTS everywhere
-- ============================================

-- Needed for gen_random_uuid()
create extension if not exists "pgcrypto";

-- ============================================
-- 1. PRODUCTS
-- ============================================
create table if not exists shop_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric not null default 0,
  stock_quantity integer not null default 0,
  created_at timestamptz default now()
);

-- ============================================
-- 2. CUSTOMERS
-- ============================================
create table if not exists shop_customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  address text,
  balance numeric not null default 0,
  created_at timestamptz default now()
);

-- ============================================
-- 3. INVOICES
-- ============================================
create table if not exists shop_invoices (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references shop_customers(id) on delete set null,
  total_amount numeric not null default 0,
  status text not null default 'pending',   -- 'pending' | 'paid'
  tax numeric default 0,                     -- percentage
  discount numeric default 0,                -- percentage
  created_at timestamptz default now()
);

-- ============================================
-- 4. INVOICE ITEMS (line items per invoice)
-- ============================================
create table if not exists shop_invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid references shop_invoices(id) on delete cascade,
  product_id uuid references shop_products(id) on delete set null,
  quantity integer not null,
  price numeric not null,
  total numeric not null
);

-- ============================================
-- 5. STOCK TRANSACTIONS (in = purchase, out = invoice)
-- ============================================
create table if not exists shop_stock_transactions (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references shop_products(id) on delete set null,
  transaction_type text not null,   -- 'in' | 'out'
  quantity integer not null,
  notes text,
  created_at timestamptz default now()
);

-- ============================================
-- 6. PURCHASES (Purchasing module)
-- ============================================
create table if not exists shop_purchases (
  id uuid primary key default gen_random_uuid(),
  supplier_name text not null,
  product_id uuid references shop_products(id) on delete set null,
  product_name text,
  quantity integer not null,
  unit_cost numeric not null default 0,
  total numeric not null default 0,
  created_at timestamptz default now()
);

-- ============================================
-- ROW LEVEL SECURITY — allow any logged-in user
-- (adjust later if you want owner-only restrictions)
-- ============================================
alter table shop_products enable row level security;
alter table shop_customers enable row level security;
alter table shop_invoices enable row level security;
alter table shop_invoice_items enable row level security;
alter table shop_stock_transactions enable row level security;
alter table shop_purchases enable row level security;

-- Products
drop policy if exists "authenticated_all_products" on shop_products;
create policy "authenticated_all_products" on shop_products
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Customers
drop policy if exists "authenticated_all_customers" on shop_customers;
create policy "authenticated_all_customers" on shop_customers
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Invoices
drop policy if exists "authenticated_all_invoices" on shop_invoices;
create policy "authenticated_all_invoices" on shop_invoices
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Invoice items
drop policy if exists "authenticated_all_invoice_items" on shop_invoice_items;
create policy "authenticated_all_invoice_items" on shop_invoice_items
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Stock transactions
drop policy if exists "authenticated_all_stock_transactions" on shop_stock_transactions;
create policy "authenticated_all_stock_transactions" on shop_stock_transactions
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- Purchases
drop policy if exists "authenticated_all_purchases" on shop_purchases;
create policy "authenticated_all_purchases" on shop_purchases
  for all using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
