create table public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  featured boolean not null default false,
  author_id uuid references public.admin_users(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.blog_post_translations (
  id uuid primary key default gen_random_uuid(), post_id uuid not null references public.blog_posts(id) on delete cascade,
  locale text not null check (locale in ('fr','en')), title text not null, slug text not null,
  excerpt text, body text not null, seo_title text, seo_description text,
  unique(post_id, locale), unique(locale, slug)
);
create table public.blog_categories (
  id uuid primary key default gen_random_uuid(), slug text not null unique
);
create table public.blog_category_translations (
  id uuid primary key default gen_random_uuid(), category_id uuid not null references public.blog_categories(id) on delete cascade,
  locale text not null check (locale in ('fr','en')), name text not null, description text,
  unique(category_id, locale), unique(locale, name)
);
create table public.blog_post_category_links (
  post_id uuid not null references public.blog_posts(id) on delete cascade,
  category_id uuid not null references public.blog_categories(id) on delete cascade,
  primary key(post_id, category_id)
);
create index blog_posts_public_idx on public.blog_posts(featured desc, published_at desc) where status = 'published';
create index blog_translations_locale_slug_idx on public.blog_post_translations(locale, slug);
create trigger blog_posts_touch_updated_at before update on public.blog_posts for each row execute function public.touch_updated_at();

create table public.pages (
  id uuid primary key default gen_random_uuid(), internal_name text not null unique, page_type text not null,
  status text not null default 'draft' check (status in ('draft','scheduled','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.page_translations (
  id uuid primary key default gen_random_uuid(), page_id uuid not null references public.pages(id) on delete cascade,
  locale text not null check (locale in ('fr','en')), title text not null, slug text not null,
  seo_title text, seo_description text, unique(page_id, locale), unique(locale, slug)
);
create table public.page_sections (
  id uuid primary key default gen_random_uuid(), page_translation_id uuid not null references public.page_translations(id) on delete cascade,
  section_type text not null check (section_type in ('hero','text','image','text_image','gallery','video','card_grid','statistics','faq','cta','testimonials')),
  content_json jsonb not null default '{}'::jsonb, sort_order integer not null default 0, is_visible boolean not null default true
);
create trigger pages_touch_updated_at before update on public.pages for each row execute function public.touch_updated_at();

create table public.testimonials (
  id uuid primary key default gen_random_uuid(), author_name text not null, author_role text, organization text,
  avatar_media_id uuid references public.media_assets(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','scheduled','published','archived')), sort_order integer not null default 0
);
create table public.testimonial_translations (
  id uuid primary key default gen_random_uuid(), testimonial_id uuid not null references public.testimonials(id) on delete cascade,
  locale text not null check (locale in ('fr','en')), content text not null, unique(testimonial_id, locale)
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(), name text not null check (length(name) between 2 and 120),
  email text not null check (length(email) <= 254), organization text check (organization is null or length(organization) <= 160),
  request_type text not null check (request_type in ('project','product','partnership','press','other')),
  subject text not null check (length(subject) between 2 and 180), message text not null check (length(message) between 10 and 5000),
  locale text not null check (locale in ('fr','en')), consent_given_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','in_progress','resolved','archived')),
  internal_note text, created_at timestamptz not null default now(), resolved_at timestamptz
);
create index contact_messages_status_created_idx on public.contact_messages(status, created_at desc);

create table public.site_settings (
  id uuid primary key default gen_random_uuid(), setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb, is_public boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.navigation_items (
  id uuid primary key default gen_random_uuid(), parent_id uuid references public.navigation_items(id) on delete cascade,
  internal_key text not null unique, target_url text not null, sort_order integer not null default 0, is_active boolean not null default true
);
create table public.navigation_translations (
  id uuid primary key default gen_random_uuid(), navigation_item_id uuid not null references public.navigation_items(id) on delete cascade,
  locale text not null check (locale in ('fr','en')), label text not null, unique(navigation_item_id, locale)
);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), admin_user_id uuid references public.admin_users(id) on delete set null,
  action text not null, entity_type text not null, entity_id uuid, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table public.redirects (
  id uuid primary key default gen_random_uuid(), source_path text not null unique, destination_path text not null,
  status_code integer not null default 308 check (status_code in (301,302,307,308)), is_active boolean not null default true
);
create index audit_logs_created_idx on public.audit_logs(created_at desc);

alter table public.blog_posts enable row level security;
alter table public.blog_post_translations enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_category_translations enable row level security;
alter table public.blog_post_category_links enable row level security;
alter table public.pages enable row level security;
alter table public.page_translations enable row level security;
alter table public.page_sections enable row level security;
alter table public.testimonials enable row level security;
alter table public.testimonial_translations enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;
alter table public.navigation_items enable row level security;
alter table public.navigation_translations enable row level security;
alter table public.audit_logs enable row level security;
alter table public.redirects enable row level security;

create policy blog_public_read on public.blog_posts for select to anon, authenticated using (status = 'published' and (published_at is null or published_at <= now()));
create policy blog_admin_all on public.blog_posts for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy blog_translation_public_read on public.blog_post_translations for select to anon, authenticated using (exists(select 1 from public.blog_posts p where p.id = post_id and p.status = 'published' and (p.published_at is null or p.published_at <= now())));
create policy blog_translation_admin_all on public.blog_post_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy blog_category_admin_all on public.blog_categories for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy blog_category_public_read on public.blog_categories for select to anon, authenticated using (exists(select 1 from public.blog_post_category_links l join public.blog_posts p on p.id = l.post_id where l.category_id = blog_categories.id and p.status = 'published'));
create policy blog_category_translation_admin_all on public.blog_category_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy blog_category_translation_public_read on public.blog_category_translations for select to anon, authenticated using (exists(select 1 from public.blog_post_category_links l join public.blog_posts p on p.id = l.post_id where l.category_id = blog_category_translations.category_id and p.status = 'published'));
create policy blog_post_category_public_read on public.blog_post_category_links for select to anon, authenticated using (exists(select 1 from public.blog_posts p where p.id = post_id and p.status = 'published'));
create policy blog_post_category_admin_all on public.blog_post_category_links for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));

create policy pages_public_read on public.pages for select to anon, authenticated using (status = 'published');
create policy pages_admin_all on public.pages for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy page_translations_public_read on public.page_translations for select to anon, authenticated using (exists(select 1 from public.pages p where p.id = page_id and p.status = 'published'));
create policy page_translations_admin_all on public.page_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy page_sections_public_read on public.page_sections for select to anon, authenticated using (is_visible and exists(select 1 from public.page_translations t join public.pages p on p.id = t.page_id where t.id = page_translation_id and p.status = 'published'));
create policy page_sections_admin_all on public.page_sections for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy testimonial_admin_all on public.testimonials for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy testimonial_translation_admin_all on public.testimonial_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy testimonial_public_read on public.testimonials for select to anon, authenticated using (status = 'published');
create policy testimonial_translation_public_read on public.testimonial_translations for select to anon, authenticated using (exists(select 1 from public.testimonials t where t.id = testimonial_id and t.status = 'published'));

create policy contact_message_admin_read on public.contact_messages for select to authenticated using ((select public.is_active_admin()));
create policy contact_message_admin_update on public.contact_messages for update to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy contact_message_admin_insert on public.contact_messages for insert to authenticated with check ((select public.is_active_admin()));
create policy settings_public_read on public.site_settings for select to anon, authenticated using (is_public);
create policy settings_admin_all on public.site_settings for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy navigation_public_read on public.navigation_items for select to anon, authenticated using (is_active);
create policy navigation_admin_all on public.navigation_items for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy navigation_translations_public_read on public.navigation_translations for select to anon, authenticated using (exists(select 1 from public.navigation_items n where n.id = navigation_item_id and n.is_active));
create policy navigation_translations_admin_all on public.navigation_translations for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));
create policy audit_logs_admin_read on public.audit_logs for select to authenticated using ((select public.is_active_admin()));
create policy audit_logs_admin_insert on public.audit_logs for insert to authenticated with check ((select public.is_active_admin()));
create policy redirects_public_read on public.redirects for select to anon, authenticated using (is_active);
create policy redirects_admin_all on public.redirects for all to authenticated using ((select public.is_active_admin())) with check ((select public.is_active_admin()));

grant select on public.blog_posts, public.blog_post_translations, public.blog_categories, public.blog_category_translations, public.blog_post_category_links, public.pages, public.page_translations, public.page_sections, public.testimonials, public.testimonial_translations, public.site_settings, public.navigation_items, public.navigation_translations, public.redirects to anon, authenticated;
grant select, insert, update on public.blog_posts, public.blog_post_translations, public.blog_categories, public.blog_category_translations, public.blog_post_category_links, public.pages, public.page_translations, public.page_sections, public.testimonials, public.testimonial_translations, public.site_settings, public.navigation_items, public.navigation_translations, public.redirects, public.contact_messages, public.audit_logs to authenticated;
grant select, insert on public.audit_logs to authenticated;
