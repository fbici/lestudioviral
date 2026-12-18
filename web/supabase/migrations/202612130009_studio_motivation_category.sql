-- An explicit editorial category, not a new media format or keyword inference.
begin;
do $$
declare v_id uuid;
begin
 select category_id into v_id from public.category_translations
 where locale='fr' and slug='video-de-motivation';
 if v_id is null then
  insert into public.categories(category_type,sort_order) values('creative',20) returning id into v_id;
 elsif not exists(select 1 from public.categories where id=v_id and category_type='creative') then
  raise exception 'The video-de-motivation slug already belongs to another category type';
 end if;
 insert into public.category_translations(category_id,locale,name,slug)
 values(v_id,'fr','Vidéo de motivation','video-de-motivation'),
       (v_id,'en','Motivational video','motivational-video')
 on conflict(category_id,locale) do nothing;
end;$$;
notify pgrst, 'reload schema';
commit;
