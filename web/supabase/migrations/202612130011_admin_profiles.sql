-- Private administrator presentation only. No auth identity, role or MFA changes.
begin;
alter table public.admin_users
 add column avatar_media_id uuid references public.media_assets(id) on delete restrict,
 add column job_title text not null default '' check (char_length(job_title)<=120),
 add column bio text not null default '' check (char_length(bio)<=500);
comment on column public.admin_users.avatar_media_id is 'Private backoffice avatar; never grants public access to media.';
notify pgrst, 'reload schema';
commit;
