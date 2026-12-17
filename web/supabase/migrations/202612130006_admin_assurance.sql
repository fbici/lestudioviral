-- The server still permits initial MFA enrollment for existing administrators.
-- Direct authenticated database administration requires AAL2; a stolen password
-- alone must not bypass the server-side MFA gate through the public REST API.
begin;
create or replace function public.is_active_admin()
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce((nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'aal')='aal2',false)
 and exists(select 1 from public.admin_users where auth_user_id=(select auth.uid()) and is_active);
$$;
commit;
