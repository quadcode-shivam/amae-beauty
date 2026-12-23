"use client";
import { addVariant, createProduct, updateProduct, updateVariant } from "@/app/admin/actions";
import type { Product } from "@/types";
import { ActionForm } from "./ActionForm";
import { ProductFields, VariantFields } from "./Fields";

const grid = "grid grid-cols-1 gap-4 border border-line bg-white p-5 sm:grid-cols-2";

export function NewProductForm() {
  return (
    <ActionForm action={createProduct} submit="Create product" className={grid}>
      <ProductFields />
      <h2 className="col-span-full mt-2 text-xl">First shade</h2>
      <VariantFields withPrice={false} />
    </ActionForm>
  );
}

export function EditProductForms({ product }: { product: Product }) {
  return (
    <div className="space-y-8">
      <ActionForm action={updateProduct.bind(null, product.id)} submit="Save product" className={grid}>
        <ProductFields product={product} />
        <label className="col-span-full flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={product.active} />Visible in the store</label>
      </ActionForm>
      <h2 className="text-2xl">Shades</h2>
      {product.product_variants.map((v) => (
        // the stock input has its own key, so it reloads after a sale without losing the message
        <ActionForm key={v.id} action={updateVariant.bind(null, v.id)} submit="Save shade" className={grid}>
          <VariantFields variant={v} />
        </ActionForm>
      ))}
      <h2 className="text-2xl">Add a shade</h2>
      <ActionForm key={product.product_variants.length} action={addVariant.bind(null, product.id)} submit="Add shade" className={grid}>
        <VariantFields />
      </ActionForm>
    </div>
  );
}
