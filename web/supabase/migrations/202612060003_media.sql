create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_key text not null unique,
  file_name text not null,
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp','image/avif','image/svg+xml','video/mp4','video/webm','audio/mpeg','audio/ogg','audio/wav','application/pdf')),
  file_size bigint not null check (file_size > 0 and file_size <= 52428800),
  width integer check (width is null or width > 0),
  height integer check (height is null or height > 0),
  alt_text jsonb not null default '{}'::jsonb check (jsonb_typeof(alt_text) = 'object'),
  uploaded_by uuid references public.admin_users(id) on delete set null,
  created_at timestamptz not null default now()
);
create table public.catalog_item_media (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  media_id uuid not null references public.media_assets(id) on delete restrict,
  media_role text not null check (media_role in ('cover','gallery','video','audio','document')),
  sort_order integer not null default 0,
  caption jsonb not null default '{}'::jsonb check (jsonb_typeof(caption) = 'object'),
  unique(item_id, media_id, media_role)
);
create index catalog_item_media_order_idx on public.catalog_item_media(item_id, media_role, sort_order);

alter table public.media_assets enable row level security;
alter table public.catalog_item_media enable row level security;
create policy media_admin_all on public.media_assets for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy item_media_read_public on public.catalog_item_media for select to anon, authenticated using (exists(select 1 from public.catalog_items i where i.id = item_id and i.status = 'published' and i.visibility = 'public' and (i.published_at is null or i.published_at <= now())));
create policy item_media_admin_all on public.catalog_item_media for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy media_read_publicly_used on public.media_assets for select to anon, authenticated using (exists(select 1 from public.catalog_item_media m join public.catalog_items i on i.id = m.item_id where m.media_id = public.media_assets.id and i.status = 'published' and i.visibility = 'public' and (i.published_at is null or i.published_at <= now())));
grant select on public.media_assets, public.catalog_item_media to anon, authenticated;
grant insert, update, delete on public.media_assets, public.catalog_item_media to authenticated;
