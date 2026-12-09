-- Remove all product variant compare-at / original prices so no discounts appear on the storefront
update public.product_variants
set original_price = null,
    updated_at = now()
where original_price is not null;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'product_variants'
      and column_name = 'compare_at_price'
  ) then
    execute 'update public.product_variants set compare_at_price = null where compare_at_price is not null';
  end if;
end $$;
