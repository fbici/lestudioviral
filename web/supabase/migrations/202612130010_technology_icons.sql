-- Existing names, IDs and project associations are left untouched.
begin;
alter table public.technologies add column icon_key text;
comment on column public.technologies.icon_key is 'Local icon catalog key. NULL: exact-name default; generic: neutral code icon.';
alter table public.technologies add constraint technologies_icon_key_check
 check (icon_key is null or icon_key in ('generic','html5','css3','javascript','typescript','python','php','java','c','cplusplus','csharp','go','rust','ruby','swift','kotlin','dart','r','scala','elixir','bash','react','vuejs','angular','svelte','nextjs','nuxtjs','tailwindcss','bootstrap','nodejs','express','nestjs','django','fastapi','flask','laravel','symfony','spring','dotnetcore','rails','postgresql','mysql','mariadb','mongodb','redis','sqlite','microsoftsqlserver','oracle','firebase','supabase','graphql','docker','kubernetes','nginx','apache','linux','git','github','gitlab','figma','wordpress','flutter','reactnative'));
notify pgrst, 'reload schema';
commit;
