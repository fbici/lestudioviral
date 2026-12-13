-- Apply through Supabase SQL editor/migrations before using the new editors.
-- No secrets, no public draft access. RPCs are service-role only.
begin;
create table public.site_page_drafts (
 page_key text not null, locale text not null check(locale in ('fr','en')),
 document jsonb not null check(jsonb_typeof(document)='object'), updated_at timestamptz not null default now(),
 primary key(page_key,locale)
);
create table public.site_page_publications (like public.site_page_drafts including all);
alter table public.site_page_drafts enable row level security;
alter table public.site_page_publications enable row level security;
grant all on public.site_page_drafts,public.site_page_publications to service_role;
grant select on public.site_page_publications to anon,authenticated;
create policy published_page_read on public.site_page_publications for select to anon,authenticated using(true);
create function public.cms_save_page(p_key text,p_locale text,p_document jsonb,p_action text,p_admin uuid) returns void
language plpgsql security invoker set search_path='' as $$
begin
 perform pg_advisory_xact_lock(hashtext('lsv_cms_media'));
 if p_locale not in ('fr','en') or p_action not in ('draft','publish','unpublish') or jsonb_typeof(p_document)<>'object' or octet_length(p_document::text)>720000 then raise exception 'Invalid page'; end if;
 insert into public.site_page_drafts values(p_key,p_locale,p_document,now()) on conflict(page_key,locale) do update set document=excluded.document,updated_at=now();
 if p_action='publish' then insert into public.site_page_publications values(p_key,p_locale,p_document,now()) on conflict(page_key,locale) do update set document=excluded.document,updated_at=now(); end if;
 if p_action='unpublish' then delete from public.site_page_publications where page_key=p_key and locale=p_locale; end if;
 insert into public.audit_logs(admin_user_id,action,entity_type,metadata) values(p_admin,'page.'||p_action,'site_page',jsonb_build_object('page',p_key,'locale',p_locale));
end;$$;
revoke all on function public.cms_save_page(text,text,jsonb,text,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_page(text,text,jsonb,text,uuid) to service_role;

alter table public.blog_posts add column if not exists cover_media_id uuid references public.media_assets(id) on delete restrict;
-- Assets used by public content/settings/inline article images may be served publicly.
create policy media_read_cms_content on public.media_assets for select to anon,authenticated using (
 exists(select 1 from public.site_page_publications p where position('/api/media/'||storage_key in p.document::text)>0)
 or exists(select 1 from public.site_settings s where s.is_public and position('/api/media/'||storage_key in s.setting_value::text)>0)
 or exists(select 1 from public.product_details d join public.catalog_items i on i.id=d.item_id where d.cover_image_url='/api/media/'||storage_key and i.status='published' and i.visibility='public' and (i.published_at is null or i.published_at<=now()))
 or exists(select 1 from public.blog_posts b where b.cover_media_id=public.media_assets.id and b.status='published' and (b.published_at is null or b.published_at<=now()))
 or exists(select 1 from public.blog_post_translations t join public.blog_posts b on b.id=t.post_id where b.status='published' and (b.published_at is null or b.published_at<=now()) and position('/api/media/'||storage_key in t.body)>0)
);

create function public.cms_save_catalog(p_data jsonb,p_admin uuid) returns uuid
language plpgsql security invoker set search_path='' as $$
declare v_id uuid; v_old public.catalog_items; v_status text; t jsonb; m jsonb; v_tech uuid; v_name text; v_slug text;
begin
 perform pg_advisory_xact_lock(hashtext('lsv_cms_media'));
 if p_data->>'id' is not null then
  select * into strict v_old from public.catalog_items where id=(p_data->>'id')::uuid for update;
  v_id=v_old.id;
 else v_id=gen_random_uuid(); end if;
 v_status=coalesce(p_data->>'status','draft');
 insert into public.catalog_items(id,item_type,status,visibility,featured,progress_status,start_date,completion_date,published_at)
 values(v_id,coalesce(v_old.item_type,p_data->>'type'),case when v_status='scheduled' then 'published' else v_status end,coalesce(p_data->>'visibility','private'),coalesce((p_data->>'featured')::boolean,false),coalesce(p_data->>'progressStatus','unspecified'),nullif(p_data->>'startDate','')::date,nullif(p_data->>'completionDate','')::date,
 case when v_status='published' then coalesce(least(v_old.published_at,now()),now()) when v_status='scheduled' then (p_data->>'publishedAt')::timestamptz else v_old.published_at end)
 on conflict(id) do update set status=excluded.status,visibility=excluded.visibility,featured=excluded.featured,progress_status=excluded.progress_status,start_date=excluded.start_date,completion_date=excluded.completion_date,published_at=excluded.published_at;
 for t in select value from jsonb_array_elements(p_data->'translations') loop
  insert into public.catalog_item_translations(item_id,locale,title,slug,excerpt,description,objectives,problem_statement,solution,features,target_audience,seo_title,seo_description,translation_status)
  values(v_id,t->>'locale',t->>'title',t->>'slug',t->>'excerpt',t->>'description',t->>'objectives',t->>'problem_statement',t->>'solution',coalesce(t->'features','[]'),t->>'target_audience',t->>'seo_title',t->>'seo_description','complete')
  on conflict(item_id,locale) do update set title=excluded.title,slug=excluded.slug,excerpt=excluded.excerpt,description=excluded.description,objectives=excluded.objectives,problem_statement=excluded.problem_statement,solution=excluded.solution,features=excluded.features,target_audience=excluded.target_audience,seo_title=excluded.seo_title,seo_description=excluded.seo_description;
 end loop;
 if coalesce(v_old.item_type,p_data->>'type')='product' then
 insert into public.product_details(item_id,product_type,store_key,cover_image_url,availability,price_amount,currency,external_purchase_url,faq)
 values(v_id,coalesce(nullif(p_data->>'productType',''),'digital'),coalesce(p_data->>'storeKey','lsv'),nullif(p_data->>'coverImageUrl',''),coalesce(p_data->>'availability','unavailable'),nullif(p_data->>'priceAmount','')::numeric,case when nullif(p_data->>'priceAmount','') is not null then p_data->>'currency' else null end,nullif(p_data->>'purchaseUrl',''),coalesce(p_data->'faq','[]'))
 on conflict(item_id) do update set product_type=excluded.product_type,store_key=excluded.store_key,cover_image_url=excluded.cover_image_url,availability=excluded.availability,price_amount=excluded.price_amount,currency=excluded.currency,external_purchase_url=excluded.external_purchase_url,faq=excluded.faq;
 end if;
 if p_data ? 'categoryIds' then
 delete from public.catalog_item_categories where item_id=v_id;
 insert into public.catalog_item_categories select v_id,value::uuid from jsonb_array_elements_text(p_data->'categoryIds') on conflict do nothing;
 end if;
 if p_data ? 'technologies' then
 delete from public.catalog_item_technologies where item_id=v_id;
 for v_name in select value from jsonb_array_elements_text(p_data->'technologies') loop
  v_slug=trim(both '-' from regexp_replace(lower(v_name),'[^a-z0-9]+','-','g'));
  insert into public.technologies(name,slug) values(v_name,v_slug) on conflict(slug) do update set slug=excluded.slug returning id into v_tech;
  insert into public.catalog_item_technologies values(v_id,v_tech) on conflict do nothing;
 end loop;
 end if;
 if p_data ? 'media' then
 delete from public.catalog_item_media where item_id=v_id;
 for m in select value from jsonb_array_elements(p_data->'media') loop
 insert into public.catalog_item_media(item_id,media_id,media_role,sort_order,caption) values(v_id,(m->>'media_id')::uuid,m->>'media_role',coalesce((m->>'sort_order')::int,0),coalesce(m->'caption','{}'));
 end loop;
 end if;
 if p_data ? 'links' then
 delete from public.catalog_item_links where item_id=v_id;
 for m in select value from jsonb_array_elements(p_data->'links') loop
 insert into public.catalog_item_links(item_id,label,url,link_type,is_public,sort_order) values(v_id,m->>'label',m->>'url','website',true,0);
 end loop;
 end if;
 insert into public.audit_logs(admin_user_id,action,entity_type,entity_id) values(p_admin,case when v_old.id is null then 'catalog.create' else 'catalog.update' end,'catalog_item',v_id);
 return v_id;
end;$$;
revoke all on function public.cms_save_catalog(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_catalog(jsonb,uuid) to service_role;

create function public.cms_save_service(p_data jsonb,p_admin uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid; t jsonb;
begin
 v_id=coalesce((p_data->>'id')::uuid,gen_random_uuid());
 if p_data ? 'id' and not exists(select 1 from public.service_offers where id=v_id) then raise exception 'Not found'; end if;
 insert into public.service_offers(id,status,featured,sort_order,availability) values(v_id,p_data->>'status',coalesce((p_data->>'featured')::boolean,false),coalesce((p_data->>'sortOrder')::int,0),coalesce(p_data->>'availability','available'))
 on conflict(id) do update set status=excluded.status,featured=excluded.featured,sort_order=excluded.sort_order,availability=excluded.availability;
 for t in select value from jsonb_array_elements(p_data->'translations') loop
 insert into public.service_offer_translations(service_id,locale,title,slug,description,benefits,seo_title,seo_description) values(v_id,t->>'locale',t->>'title',t->>'slug',t->>'description',coalesce(t->'benefits','[]'),t->>'seo_title',t->>'seo_description')
 on conflict(service_id,locale) do update set title=excluded.title,slug=excluded.slug,description=excluded.description,benefits=excluded.benefits,seo_title=excluded.seo_title,seo_description=excluded.seo_description;
 end loop;
 insert into public.audit_logs(admin_user_id,action,entity_type,entity_id) values(p_admin,'service.save','service',v_id);return v_id;
end;$$;
revoke all on function public.cms_save_service(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_service(jsonb,uuid) to service_role;

create function public.cms_save_post(p_data jsonb,p_admin uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid; v_old public.blog_posts; t jsonb; v_status text; v_category uuid;
begin
 perform pg_advisory_xact_lock(hashtext('lsv_cms_media'));
 if p_data ? 'id' then select * into strict v_old from public.blog_posts where id=(p_data->>'id')::uuid for update;v_id=v_old.id;else v_id=gen_random_uuid();end if;
 v_status=coalesce(p_data->>'status','draft');
 insert into public.blog_posts(id,status,featured,author_id,cover_media_id,published_at) values(v_id,case when v_status='scheduled' then 'published' else v_status end,coalesce((p_data->>'featured')::boolean,false),coalesce(v_old.author_id,p_admin),case when p_data ? 'coverMediaId' then nullif(p_data->>'coverMediaId','')::uuid else v_old.cover_media_id end,case when v_status='published' then coalesce(least(v_old.published_at,now()),now()) when v_status='scheduled' then (p_data->>'publishedAt')::timestamptz else v_old.published_at end)
 on conflict(id) do update set status=excluded.status,featured=excluded.featured,cover_media_id=excluded.cover_media_id,published_at=excluded.published_at;
 for t in select value from jsonb_array_elements(p_data->'translations') loop
 insert into public.blog_post_translations(post_id,locale,title,slug,excerpt,body,seo_title,seo_description) values(v_id,t->>'locale',t->>'title',t->>'slug',t->>'excerpt',t->>'body',t->>'seo_title',t->>'seo_description')
 on conflict(post_id,locale) do update set title=excluded.title,slug=excluded.slug,excerpt=excluded.excerpt,body=excluded.body,seo_title=excluded.seo_title,seo_description=excluded.seo_description;
 end loop;
 if p_data ? 'categoryNames' then
 delete from public.blog_post_category_links where post_id=v_id;
 for t in select value from jsonb_array_elements(p_data->'categoryNames') loop
 insert into public.blog_categories(slug) values(t->>'slug') on conflict(slug) do update set slug=excluded.slug returning id into v_category;
 insert into public.blog_category_translations(category_id,locale,name) values(v_category,'fr',t->>'name') on conflict(category_id,locale) do update set name=excluded.name;
 insert into public.blog_post_category_links values(v_id,v_category) on conflict do nothing;
 end loop;end if;
 if p_data ? 'categoryIds' then delete from public.blog_post_category_links where post_id=v_id;insert into public.blog_post_category_links select v_id,value::uuid from jsonb_array_elements_text(p_data->'categoryIds') on conflict do nothing;end if;
 insert into public.audit_logs(admin_user_id,action,entity_type,entity_id) values(p_admin,'article.save','blog_post',v_id);return v_id;
end;$$;
revoke all on function public.cms_save_post(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_post(jsonb,uuid) to service_role;
create function public.cms_remove_media(p_id uuid,p_admin uuid) returns text language plpgsql security invoker set search_path='' as $$
declare v_key text; v_url text;
begin
 perform pg_advisory_xact_lock(hashtext('lsv_cms_media'));
 select storage_key into strict v_key from public.media_assets where id=p_id for update;
 v_url='/api/media/'||v_key;
 if exists(select 1 from public.site_page_drafts where position(v_url in document::text)>0)
 or exists(select 1 from public.site_page_publications where position(v_url in document::text)>0)
 or exists(select 1 from public.site_settings where position(v_url in setting_value::text)>0)
 or exists(select 1 from public.page_sections where position(v_url in content_json::text)>0)
 or exists(select 1 from public.catalog_item_translations where position(v_url in row_to_json(catalog_item_translations)::text)>0)
 or exists(select 1 from public.product_details where cover_image_url=v_url)
 or exists(select 1 from public.testimonials where avatar_media_id=p_id)
 or exists(select 1 from public.blog_post_translations where position(v_url in body)>0)
 then raise exception using errcode='23503', message='Media in use';end if;
 delete from public.media_assets where id=p_id;
 insert into public.audit_logs(admin_user_id,action,entity_type,entity_id) values(p_admin,'media.delete','media_asset',p_id);
 return v_key;
end;$$;
revoke all on function public.cms_remove_media(uuid,uuid) from public,anon,authenticated;
grant execute on function public.cms_remove_media(uuid,uuid) to service_role;
commit;
