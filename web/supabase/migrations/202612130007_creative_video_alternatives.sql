-- Two external viewing options for the same video / the same first episode.
-- Existing primary links, series counts, audio and publications are preserved.
begin;
alter table public.creative_details add column video_url_secondary text;
alter table public.creative_details add constraint creative_secondary_social_video check (
 video_url_secondary is null or (
  format in ('video','series') and length(video_url_secondary)<=1500
  and video_url_secondary ~ '^https://(www\.|m\.|web\.|vm\.|vt\.)?(youtube\.com|youtu\.be|tiktok\.com|facebook\.com|fb\.watch)/[^[:space:]]+$'
 )
);
alter function public.cms_save_catalog(jsonb,uuid) rename to cms_save_catalog_single_video;
create function public.cms_save_catalog(p_data jsonb,p_admin uuid)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid;
begin
 -- Clear before the prior RPC changes format, so changing a video to music does
 -- not violate the secondary-link constraint midway through the transaction.
 if p_data ? 'creative' and (
  p_data->'creative' ? 'videoUrl2' or
  p_data->'creative'->>'format' not in ('video','series')
 ) then
  update public.creative_details set video_url_secondary=null
   where item_id=nullif(p_data->>'id','')::uuid;
 end if;
 v_id=public.cms_save_catalog_single_video(p_data,p_admin);
 if p_data ? 'creative' and p_data->'creative' ? 'videoUrl2' then
  update public.creative_details
   set video_url_secondary=case when format in ('video','series')
    then nullif(p_data->'creative'->>'videoUrl2','') else null end
   where item_id=v_id;
 end if;
 return v_id;
end;$$;
revoke all on function public.cms_save_catalog_single_video(jsonb,uuid) from public,anon,authenticated;
revoke all on function public.cms_save_catalog(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_catalog_single_video(jsonb,uuid) to service_role;
grant execute on function public.cms_save_catalog(jsonb,uuid) to service_role;
notify pgrst, 'reload schema';
commit;
