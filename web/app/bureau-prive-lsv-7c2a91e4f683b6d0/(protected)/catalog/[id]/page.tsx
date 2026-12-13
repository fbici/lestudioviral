import { AdminCatalogEditor } from "../../../../../components/admin-catalog-editor";
export default async function EditCatalogItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminCatalogEditor id={id} />;
}
