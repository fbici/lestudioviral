import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "cloudflare:workers";

export const PRIVATE_ADMIN_PATH = "/bureau-prive-lsv-7c2a91e4f683b6d0";
const cookieName = "lsv_admin";

export async function requireAdminPage() {
  const token = (await cookies()).get(cookieName)?.value;
  if (token && await isAdmin(token)) return;
  redirect(`${PRIVATE_ADMIN_PATH}/login`);
}

export async function isAdmin(token: string) {
  const url = (env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)?.replace(/\/$/, "");
  const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !anon || !service) return false;
  const userResponse = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: `Bearer ${token}` }, cache: "no-store" }).catch(() => null);
  if (!userResponse?.ok) return false;
  const user = await userResponse.json() as { id?: string };
  if (!user.id) return false;
  const profileResponse = await fetch(`${url}/rest/v1/admin_users?auth_user_id=eq.${encodeURIComponent(user.id)}&is_active=eq.true&select=id&limit=1`, { headers: { apikey: service, Authorization: `Bearer ${service}` }, cache: "no-store" }).catch(() => null);
  return !!profileResponse?.ok && (await profileResponse.json() as unknown[]).length > 0;
}
