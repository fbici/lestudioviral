import { requireAdminPage } from "../../../lib/admin-auth";

export default async function AdminWorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return children;
}
