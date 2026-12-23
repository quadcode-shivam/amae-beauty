import { NewProductForm } from "@/components/admin/ProductForms";
import { requireAdmin } from "@/lib/admin";

export default async function NewProduct() {
  await requireAdmin();
  return (
    <>
      <h1 className="mb-6 text-3xl">New <em>product</em></h1>
      <NewProductForm />
    </>
  );
}
