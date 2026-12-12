create table public.product_details (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null unique references public.catalog_items(id) on delete cascade,
  product_type text not null,
  commercial_model text,
  store_key text not null default 'lsv' check (store_key in ('lsv','academi-digital')),
  cover_image_url text,
  availability text not null default 'unavailable' check (availability in ('available','coming_soon','unavailable','discontinued')),
  price_amount numeric(12,2),
  currency text check (currency is null or currency in ('XOF','EUR','USD')),
  external_purchase_url text,
  faq jsonb not null default '[]'::jsonb check (jsonb_typeof(faq) = 'array'),
  check (price_amount is null or price_amount >= 0),
  check ((price_amount is null) = (currency is null))
);

alter table public.product_details add column if not exists store_key text not null default 'lsv' check (store_key in ('lsv','academi-digital'));
alter table public.product_details add column if not exists cover_image_url text;

create function public.ensure_product_catalog_type()
returns trigger language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.catalog_items where id = new.item_id and item_type = 'product') then
    raise exception 'product_details requires a product catalog item';
  end if;
  return new;
end;
$$;
create trigger product_details_type_check before insert or update on public.product_details for each row execute function public.ensure_product_catalog_type();

create table public.service_offers (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  availability text not null default 'available' check (availability in ('available','limited','unavailable')),
  featured boolean not null default false,
  sort_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.service_offer_translations (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.service_offers(id) on delete cascade,
  locale text not null check (locale in ('fr','en')),
  title text not null,
  slug text not null,
  description text,
  benefits jsonb not null default '[]'::jsonb check (jsonb_typeof(benefits) = 'array'),
  seo_title text,
  seo_description text,
  unique (service_id, locale),
  unique (locale, slug)
);
create index service_offers_public_idx on public.service_offers(featured desc, sort_order) where status = 'published';
create index service_offer_translations_locale_slug_idx on public.service_offer_translations(locale, slug);
create trigger service_offers_touch_updated_at before update on public.service_offers for each row execute function public.touch_updated_at();

alter table public.product_details enable row level security;
alter table public.service_offers enable row level security;
alter table public.service_offer_translations enable row level security;
create policy product_details_public_read on public.product_details for select to anon, authenticated using (exists(select 1 from public.catalog_items i where i.id = item_id and i.item_type = 'product' and i.status = 'published' and i.visibility = 'public' and (i.published_at is null or i.published_at <= now())));
create policy product_details_admin_all on public.product_details for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy service_offers_public_read on public.service_offers for select to anon, authenticated using (status = 'published');
create policy service_offers_admin_all on public.service_offers for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy service_translation_public_read on public.service_offer_translations for select to anon, authenticated using (exists(select 1 from public.service_offers s where s.id = service_id and s.status = 'published'));
create policy service_translation_admin_all on public.service_offer_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
grant select on public.product_details, public.service_offers, public.service_offer_translations to anon, authenticated;
grant all on public.product_details, public.service_offers, public.service_offer_translations to authenticated;
