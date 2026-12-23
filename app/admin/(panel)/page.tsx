import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { money } from "@/lib/format";
import { releaseExpired } from "@/lib/catalog";
import type { Product } from "@/types";

export default async function AdminProducts() {
  const { db } = await requireAdmin();
  await releaseExpired();
  const { data, error } = await db.from("products").select("*, product_variants(*)").order("created_at");
  if (error) throw new Error(error.message);
  const products = data as Product[];
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl">Products &amp; <em>stock</em></h1>
        <Link href="/admin/products/new" className="btn">Add product</Link>
      </div>
      {!products.length && <p className="text-sm text-muted">No products yet.</p>}
      {products.map((p) => (
        <section key={p.id} className="mb-6 border border-line bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-line p-4">
            <h2 className="text-lg">{p.name} {!p.active && <span className="ml-2 bg-neutral-200 px-2 py-0.5 font-sans text-xs">Hidden</span>}</h2>
            <Link href={`/admin/products/${p.id}`} className="text-sm underline">Edit</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-muted"><tr><th className="p-3">Shade</th><th className="p-3">SKU</th><th className="p-3">Price</th><th className="p-3">Stock</th></tr></thead>
              <tbody>
                {[...p.product_variants].sort((a, b) => a.position - b.position || a.sku.localeCompare(b.sku)).map((v) => (
                  <tr key={v.id} className="border-t border-line">
                    <td className="p-3"><span className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: v.shade_hex }} />{v.shade_name}</td>
                    <td className="p-3">{v.sku}</td>
                    <td className="p-3">{money(Number(v.price))}</td>
                    <td className={`p-3 ${v.stock_quantity <= 3 ? "font-semibold text-crimson" : ""}`}>{v.stock_quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
