create extension if not exists pgcrypto;

create table public.admin_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text not null,
  is_active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.is_active_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where auth_user_id = (select auth.uid()) and is_active);
$$;

create table public.catalog_items (
  id uuid primary key default gen_random_uuid(),
  item_type text not null check (item_type in ('project','product','creative','experiment')),
  internal_reference text unique,
  status text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  visibility text not null default 'private' check (visibility in ('public','unlisted','private')),
  progress_status text not null default 'unspecified' check (progress_status in ('unspecified','planned','in_progress','paused','completed')),
  featured boolean not null default false,
  published_at timestamptz,
  archived_at timestamptz,
  start_date date,
  completion_date date,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (completion_date is null or start_date is null or completion_date >= start_date)
);
create table public.catalog_item_translations (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  locale text not null check (locale in ('fr','en')),
  title text not null, slug text not null, excerpt text, description text,
  objectives text, problem_statement text, solution text,
  features jsonb not null default '[]'::jsonb check (jsonb_typeof(features) = 'array'),
  target_audience text, seo_title text, seo_description text,
  translation_status text not null default 'draft' check (translation_status in ('draft','review','complete')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (item_id, locale), unique (locale, slug)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(), parent_id uuid references public.categories(id) on delete set null,
  category_type text check (category_type is null or category_type in ('project','product','creative','experiment')),
  icon text, sort_order integer not null default 0, is_active boolean not null default true, created_at timestamptz not null default now()
);
create table public.category_translations (
  id uuid primary key default gen_random_uuid(), category_id uuid not null references public.categories(id) on delete cascade,
  locale text not null check (locale in ('fr','en')), name text not null, slug text not null, description text,
  unique (category_id, locale), unique (locale, slug)
);
create table public.catalog_item_categories (
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict, primary key (item_id, category_id)
);
create table public.tags (id uuid primary key default gen_random_uuid(), internal_name text not null unique);
create table public.tag_translations (
  id uuid primary key default gen_random_uuid(), tag_id uuid not null references public.tags(id) on delete cascade,
  locale text not null check (locale in ('fr','en')), label text not null, slug text not null,
  unique (tag_id, locale), unique (locale, slug)
);
create table public.catalog_item_tags (
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade, primary key (item_id, tag_id)
);
create table public.technologies (id uuid primary key default gen_random_uuid(), name text not null unique, slug text not null unique);
create table public.catalog_item_technologies (
  item_id uuid not null references public.catalog_items(id) on delete cascade,
  technology_id uuid not null references public.technologies(id) on delete restrict, primary key (item_id, technology_id)
);
create table public.catalog_item_links (
  id uuid primary key default gen_random_uuid(), item_id uuid not null references public.catalog_items(id) on delete cascade,
  label text not null, url text not null, link_type text not null, is_public boolean not null default false, sort_order integer not null default 0
);
create table public.catalog_item_relations (
  id uuid primary key default gen_random_uuid(), source_item_id uuid not null references public.catalog_items(id) on delete cascade,
  target_item_id uuid not null references public.catalog_items(id) on delete cascade, relation_type text not null,
  sort_order integer not null default 0, check (source_item_id <> target_item_id), unique (source_item_id, target_item_id, relation_type)
);

create index catalog_items_public_idx on public.catalog_items (item_type, featured desc, sort_order, published_at desc) where status = 'published' and visibility = 'public';
create index catalog_items_status_updated_idx on public.catalog_items (status, updated_at desc);
create index catalog_translations_locale_slug_idx on public.catalog_item_translations (locale, slug);
create index catalog_translations_search_idx on public.catalog_item_translations using gin (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(excerpt,'')));
create index catalog_categories_category_idx on public.catalog_item_categories (category_id, item_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger catalog_items_touch_updated_at before update on public.catalog_items for each row execute function public.touch_updated_at();
create trigger catalog_translations_touch_updated_at before update on public.catalog_item_translations for each row execute function public.touch_updated_at();

alter table public.admin_users enable row level security;
alter table public.catalog_items enable row level security;
alter table public.catalog_item_translations enable row level security;
alter table public.categories enable row level security;
alter table public.category_translations enable row level security;
alter table public.catalog_item_categories enable row level security;
alter table public.tags enable row level security;
alter table public.tag_translations enable row level security;
alter table public.catalog_item_tags enable row level security;
alter table public.technologies enable row level security;
alter table public.catalog_item_technologies enable row level security;
alter table public.catalog_item_links enable row level security;
alter table public.catalog_item_relations enable row level security;

create policy admin_profile_read_self on public.admin_users for select to authenticated using (auth_user_id = (select auth.uid()) and is_active);
create policy catalog_read_published on public.catalog_items for select to anon, authenticated using (status = 'published' and visibility = 'public' and (published_at is null or published_at <= now()));
create policy catalog_admin_all on public.catalog_items for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy translation_read_published on public.catalog_item_translations for select to anon, authenticated using (exists(select 1 from public.catalog_items i where i.id = item_id and i.status = 'published' and i.visibility = 'public' and (i.published_at is null or i.published_at <= now())));
create policy translation_admin_all on public.catalog_item_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy category_read_active on public.categories for select to anon, authenticated using (is_active);
create policy category_admin_all on public.categories for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy category_translation_read on public.category_translations for select to anon, authenticated using (exists(select 1 from public.categories c where c.id = category_id and c.is_active));
create policy category_translation_admin_all on public.category_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy technology_read_public on public.technologies for select to anon, authenticated using (true);
create policy technology_admin_all on public.technologies for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy item_categories_read_public on public.catalog_item_categories for select to anon, authenticated using (exists(select 1 from public.catalog_items i where i.id = item_id and i.status = 'published' and i.visibility = 'public'));
create policy item_categories_admin_all on public.catalog_item_categories for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy item_technologies_read_public on public.catalog_item_technologies for select to anon, authenticated using (exists(select 1 from public.catalog_items i where i.id = item_id and i.status = 'published' and i.visibility = 'public'));
create policy item_technologies_admin_all on public.catalog_item_technologies for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy item_links_read_public on public.catalog_item_links for select to anon, authenticated using (is_public and exists(select 1 from public.catalog_items i where i.id = item_id and i.status = 'published' and i.visibility = 'public'));
create policy item_links_admin_all on public.catalog_item_links for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy item_relations_read_public on public.catalog_item_relations for select to anon, authenticated using (exists(select 1 from public.catalog_items i where i.id = source_item_id and i.status = 'published' and i.visibility = 'public'));
create policy item_relations_admin_all on public.catalog_item_relations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy tags_read_public on public.tags for select to anon, authenticated using (exists(select 1 from public.catalog_item_tags l join public.catalog_items i on i.id = l.item_id where l.tag_id = id and i.status = 'published' and i.visibility = 'public'));
create policy tags_admin_all on public.tags for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy tag_translations_read_public on public.tag_translations for select to anon, authenticated using (exists(select 1 from public.catalog_item_tags l join public.catalog_items i on i.id = l.item_id where l.tag_id = tag_id and i.status = 'published' and i.visibility = 'public'));
create policy tag_translations_admin_all on public.tag_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy item_tags_read_public on public.catalog_item_tags for select to anon, authenticated using (exists(select 1 from public.catalog_items i where i.id = item_id and i.status = 'published' and i.visibility = 'public'));
create policy item_tags_admin_all on public.catalog_item_tags for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));

grant usage on schema public to anon, authenticated;
grant select on public.catalog_items, public.catalog_item_translations, public.categories, public.category_translations, public.catalog_item_categories, public.tags, public.tag_translations, public.catalog_item_tags, public.technologies, public.catalog_item_technologies, public.catalog_item_links, public.catalog_item_relations to anon, authenticated;
grant select on public.admin_users to authenticated;
grant insert, update, delete on public.catalog_items, public.catalog_item_translations, public.categories, public.category_translations, public.catalog_item_categories, public.tags, public.tag_translations, public.catalog_item_tags, public.technologies, public.catalog_item_technologies, public.catalog_item_links, public.catalog_item_relations to authenticated;
