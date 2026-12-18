-- Explicit existing technology IDs; legacy name-based clients remain supported.
begin;
create function public.cms_save_catalog_technologies(p_data jsonb,p_admin uuid)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_id uuid; v_ids uuid[];
begin
 if jsonb_typeof(p_data->'technologyIds') is distinct from 'array' then
  raise exception 'Technology selection must be an array';
 end if;
 if jsonb_array_length(p_data->'technologyIds')>30 then raise exception 'Too many technologies'; end if;
 select coalesce(array_agg(distinct value::uuid),array[]::uuid[]) into v_ids
  from jsonb_array_elements_text(p_data->'technologyIds');
 if exists(select 1 from unnest(v_ids) as selected(id) where selected.id is null or not exists(select 1 from public.technologies t where t.id=selected.id)) then
  raise exception 'Unknown technology';
 end if;
 -- The original RPC retains all publication, media, creative and admin checks.
 v_id=public.cms_save_catalog(p_data-'technologyIds'-'technologies',p_admin);
 delete from public.catalog_item_technologies where item_id=v_id;
 insert into public.catalog_item_technologies(item_id,technology_id)
  select v_id,selected.id from unnest(v_ids) as selected(id);
 return v_id;
end;$$;
revoke all on function public.cms_save_catalog_technologies(jsonb,uuid) from public,anon,authenticated;
grant execute on function public.cms_save_catalog_technologies(jsonb,uuid) to service_role;
notify pgrst, 'reload schema';
commit;
