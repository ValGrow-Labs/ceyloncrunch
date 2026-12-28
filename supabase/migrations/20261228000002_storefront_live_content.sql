-- Add structured live storefront content (Hero, Homepage Sections, Navigation, Footer, Payment Display Settings)
alter table public.site_settings
  add column if not exists storefront_content jsonb default '{}'::jsonb;

create or replace view public.public_site_settings as
select
  id,
  store_name,
  announcement_banner,
  free_delivery_threshold,
  standard_delivery_fee,
  bank_details,
  contact_email,
  contact_phone,
  whatsapp_number,
  instagram_url,
  facebook_url,
  tiktok_url,
  storefront_content,
  updated_at
from public.site_settings
where id = 'default';

grant select on public.public_site_settings to anon, authenticated;
