import type { Product, Variant } from "@/types";

export function Field({ label, wide, ...props }: { label: string; wide?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={wide ? "col-span-full" : ""}>
      <span className="label">{label}</span>
      <input {...props} className={props.type === "color" ? "h-11 w-full border border-line" : "field"} />
    </label>
  );
}

export function ProductFields({ product }: { product?: Product }) {
  return (
    <>
      <Field label="Name" name="name" required defaultValue={product?.name} />
      <Field label="Slug (web address)" name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={product?.slug} />
      <label>
        <span className="label">Category</span>
        <select name="category" className="field" defaultValue={product?.category ?? "makeup"}>
          {["makeup", "skincare", "hair", "fragrance"].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <Field label="Base price (₹)" name="base_price" type="number" step="0.01" min="1" required defaultValue={product?.base_price} />
      <label className="col-span-full">
        <span className="label">Description</span>
        <textarea name="description" rows={3} className="field" defaultValue={product?.description} />
      </label>
      <label className="col-span-full">
        <span className="label">Gallery image URLs, one per line</span>
        <textarea name="images" rows={3} className="field" defaultValue={product?.images.join("\n")} />
      </label>
    </>
  );
}

export function VariantFields({ variant, withPrice = true }: { variant?: Variant; withPrice?: boolean }) {
  return (
    <>
      <Field label="Shade name" name="shade_name" required defaultValue={variant?.shade_name} />
      <Field label="SKU" name="sku" required defaultValue={variant?.sku} />
      <Field label="Shade colour" name="shade_hex" type="color" defaultValue={variant?.shade_hex ?? "#b5655a"} />
      {withPrice && <Field label="Price (₹)" name="price" type="number" step="0.01" min="1" required defaultValue={variant?.price} />}
      <Field key={variant?.stock_quantity} label="Stock" name="stock_quantity" type="number" min="0" step="1" required defaultValue={variant?.stock_quantity ?? 0} />
      {variant && <input type="hidden" name="expected_stock" value={variant.stock_quantity} />}
      <Field label="Image URL" name="image_url" defaultValue={variant?.image_url ?? ""} />
      <Field label="Hover swatch URL (optional)" name="swatch_image_url" defaultValue={variant?.swatch_image_url ?? ""} />
    </>
  );
}
