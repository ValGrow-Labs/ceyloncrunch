-- Persist admin-selected badge colour on products
alter table public.products
  add column if not exists badge_color text;
