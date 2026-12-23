import { notFound } from "next/navigation";
import { EditProductForms } from "@/components/admin/ProductForms";
import { requireAdmin } from "@/lib/admin";
import type { Product } from "@/types";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { db } = await requireAdmin();
  const { id } = await params;
  const { data } = await db.from("products").select("*, product_variants(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const product = data as Product;
  product.product_variants.sort((a, b) => a.position - b.position || a.sku.localeCompare(b.sku));
  return (
    <>
      <h1 className="mb-6 text-3xl">Edit <em>{product.name}</em></h1>
      <EditProductForms product={product} />
    </>
  );
}
