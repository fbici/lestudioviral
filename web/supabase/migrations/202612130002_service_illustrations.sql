-- Optional service illustrations; no content or existing translations are replaced.
begin;
alter table public.service_offers add column if not exists illustration_media_id uuid references public.media_assets(id) on delete restrict;
create policy media_read_service_illustrations on public.media_assets for select to anon, authenticated using (
 exists(select 1 from public.service_offers s where s.illustration_media_id=public.media_assets.id and s.status='published')
);
create or replace function public.cms_save_service(p_data jsonb,p_admin uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid; t jsonb; v_old public.service_offers; v_media uuid;
begin
 perform pg_advisory_xact_lock(hashtext('lsv_cms_media'));
 if p_data ? 'id' then select * into strict v_old from public.service_offers where id=(p_data->>'id')::uuid for update;v_id=v_old.id;else v_id=gen_random_uuid();end if;
 v_media=case when p_data ? 'illustrationMediaId' then nullif(p_data->>'illustrationMediaId','')::uuid else v_old.illustration_media_id end;
 if v_media is not null and not exists(select 1 from public.media_assets where id=v_media and mime_type in ('image/jpeg','image/png','image/webp','image/avif')) then raise exception 'Invalid illustration';end if;
 insert into public.service_offers(id,status,featured,sort_order,availability,illustration_media_id) values(v_id,p_data->>'status',coalesce((p_data->>'featured')::boolean,false),coalesce((p_data->>'sortOrder')::int,0),coalesce(p_data->>'availability','available'),v_media)
 on conflict(id) do update set status=excluded.status,featured=excluded.featured,sort_order=excluded.sort_order,availability=excluded.availability,illustration_media_id=excluded.illustration_media_id;
 for t in select value from jsonb_array_elements(p_data->'translations') loop
 insert into public.service_offer_translations(service_id,locale,title,slug,description,benefits,seo_title,seo_description) values(v_id,t->>'locale',t->>'title',t->>'slug',t->>'description',coalesce(t->'benefits','[]'),t->>'seo_title',t->>'seo_description')
 on conflict(service_id,locale) do update set title=excluded.title,slug=excluded.slug,description=excluded.description,benefits=excluded.benefits,seo_title=excluded.seo_title,seo_description=excluded.seo_description;
 end loop;
 insert into public.audit_logs(admin_user_id,action,entity_type,entity_id) values(p_admin,'service.save','service',v_id);return v_id;
end;$$;
revoke all on function public.cms_save_service(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_service(jsonb,uuid) to service_role;
commit;
