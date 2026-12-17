-- Studio-specific details. Products remain in Boutique, projects in Projets.
begin;
create table public.creative_details (
 item_id uuid primary key references public.catalog_items(id) on delete cascade,
 format text not null check(format in ('video','series','music','gallery','edition')),
 video_url text,
 episode_count integer check(episode_count between 1 and 10000),
 check((format='series' and episode_count is not null) or (format<>'series' and episode_count is null)),
 check(video_url is null or (format in ('video','series') and length(video_url)<=1500 and video_url ~ '^https://(www\.|m\.|web\.|vm\.|vt\.)?(youtube\.com|youtu\.be|tiktok\.com|facebook\.com|fb\.watch)/[^[:space:]]+$'))
);
alter table public.creative_details enable row level security;
create policy creative_details_public on public.creative_details for select to anon,authenticated using(exists(select 1 from public.catalog_items i where i.id=item_id and i.item_type='creative' and i.status='published' and i.visibility='public' and (i.published_at is null or i.published_at<=now())));
create policy creative_details_admin on public.creative_details for all to authenticated using((select public.is_active_admin())) with check((select public.is_active_admin()));
grant select on public.creative_details to anon,authenticated;
grant all on public.creative_details to service_role;
-- Preserve the tested catalogue RPC; extend it transactionally, not in a second HTTP save.
alter function public.cms_save_catalog(jsonb,uuid) rename to cms_save_catalog_base;
create function public.cms_save_catalog(p_data jsonb,p_admin uuid) returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid; v_kind text; v_format text; v_asset uuid;
begin
 v_id=public.cms_save_catalog_base(p_data,p_admin);
 select item_type into strict v_kind from public.catalog_items where id=v_id;
 if p_data ? 'creative' then
  if v_kind<>'creative' then raise exception 'Studio details require a creative item';end if;
  v_format=p_data->'creative'->>'format';
  insert into public.creative_details(item_id,format,video_url,episode_count)
   values(v_id,v_format,nullif(p_data->'creative'->>'videoUrl',''),nullif(p_data->'creative'->>'episodeCount','')::integer)
   on conflict(item_id) do update set format=excluded.format,video_url=excluded.video_url,episode_count=excluded.episode_count;
  if p_data->>'status' in ('published','scheduled') then
   if not exists(select 1 from public.catalog_item_media m join public.media_assets a on a.id=m.media_id where m.item_id=v_id and m.media_role='cover' and a.mime_type like 'image/%') then raise exception 'A published creation requires an image cover';end if;
   if v_format='music' and not exists(select 1 from public.catalog_item_media m join public.media_assets a on a.id=m.media_id where m.item_id=v_id and m.media_role='audio' and a.mime_type like 'audio/%') then raise exception 'Music requires audio';end if;
   if v_format in ('video','series') and nullif(p_data->'creative'->>'videoUrl','') is null then raise exception 'Video link required';end if;
  end if;
 end if;
 return v_id;
end;$$;
revoke all on function public.cms_save_catalog_base(jsonb,uuid) from public,anon,authenticated;
revoke all on function public.cms_save_catalog(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_catalog_base(jsonb,uuid) to service_role;
grant execute on function public.cms_save_catalog(jsonb,uuid) to service_role;
notify pgrst, 'reload schema';
commit;
