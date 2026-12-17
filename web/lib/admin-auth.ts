import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { resolveAdminSession, adminCookie } from "./admin-session";
export const PRIVATE_ADMIN_PATH = "/bureau-prive-lsv-7c2a91e4f683b6d0";
export async function isAdmin(token: string) {
  return !!(await resolveAdminSession(token))?.mfaSatisfied;
}
export async function requireAdminPage() {
  const token = (await cookies()).get(adminCookie)?.value;
  if (token && (await isAdmin(token))) return;
  redirect(`${PRIVATE_ADMIN_PATH}/login`);
}
