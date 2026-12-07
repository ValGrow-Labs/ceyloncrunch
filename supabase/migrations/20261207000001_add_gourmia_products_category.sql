-- Add "Gourmia Products" category so products assigned to 'gourmia-products' satisfy public.products(category) FK
insert into public.categories (id, name, description, display_order, is_active)
values (
  'gourmia-products',
  'Gourmia Products',
  'Specialty gourmet pantry provisions and curated Gourmia range items',
  11,
  true
)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  is_active = true;
