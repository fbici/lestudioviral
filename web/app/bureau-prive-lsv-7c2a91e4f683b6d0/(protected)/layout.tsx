import { requireAdminPage } from "../../../lib/admin-auth";
import { AdminShell } from "../../../components/admin-shell";

export default async function AdminWorkspaceLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage();
  return <AdminShell>{children}</AdminShell>;
}
