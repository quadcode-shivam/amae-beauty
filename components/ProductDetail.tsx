"use client";
import { useState } from "react";
import { money } from "@/lib/format";
import { cart, useStore } from "@/lib/store";
import type { Product } from "@/types";
import { Photo } from "./Photo";

export function ProductDetail({ product, initialShade }: { product: Product; initialShade?: string }) {
  const variants = product.product_variants;
  const first = variants.find((v) => v.id === initialShade) ?? variants.find((v) => v.stock_quantity > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(first?.id);
  const [image, setImage] = useState<string | null>(first?.image_url ?? product.images[0] ?? null);
  const [quantity, setQuantity] = useState(1);
  const { cart: items } = useStore();
  const v = variants.find((x) => x.id === variantId) ?? first;

  const gallery = [...new Set([v?.image_url, v?.swatch_image_url, ...product.images].filter((x): x is string => Boolean(x)))];
  const inCart = items.find((i) => i.variantId === v?.id)?.quantity ?? 0;
  const available = v ? Math.max(0, Math.min(v.stock_quantity, 10) - inCart) : 0;
  const soldOut = !v || v.stock_quantity <= 0;
  const qty = Math.min(quantity, Math.max(available, 1));

  return (
    <div className="grid gap-10 *:min-w-0 md:grid-cols-2">
      <div>
        <div className="relative aspect-square bg-cream/50"><Photo src={image} alt={`${product.name} ${v?.shade_name ?? ""}`} className="object-contain" sizes="(max-width: 768px) 100vw, 50vw" priority /></div>
        <div className="mt-3 flex gap-3 overflow-x-auto p-1">
          {gallery.map((src, i) => (
            <button key={src} onClick={() => setImage(src)} aria-label={`Show image ${i + 1}`} aria-pressed={src === image}
              className={`relative h-20 w-20 shrink-0 border ${src === image ? "border-ink" : "border-line"}`}>
              <Photo src={src} alt="" className="object-contain" sizes="80px" />
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs tracking-widest text-crimson uppercase">{product.category}</p>
        <h1 className="mt-2 text-4xl">{product.name}</h1>
        <p className="mt-3 text-xl">{money(v?.price ?? product.base_price)}</p>
        <p className="mt-4 leading-relaxed text-muted">{product.description}</p>

        {variants.length > 0 && (
          <fieldset className="mt-8">
            <legend className="text-sm">Shade: <strong>{v?.shade_name}</strong></legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {variants.map((x) => {
                const out = x.stock_quantity <= 0;
                return (
                  <button key={x.id} disabled={out} title={out ? `${x.shade_name} (out of stock)` : x.shade_name} aria-label={out ? `${x.shade_name}, out of stock` : x.shade_name} aria-pressed={x.id === v?.id}
                    onClick={() => { setVariantId(x.id); setImage(x.image_url ?? product.images[0] ?? null); setQuantity(1); }}
                    className={`relative h-10 w-10 rounded-full border-2 p-0.5 disabled:cursor-not-allowed ${x.id === v?.id ? "border-ink" : "border-transparent"}`}>
                    <span className="block h-full w-full rounded-full" style={{ background: x.shade_hex, opacity: out ? 0.35 : 1 }} />
                    {out && <span aria-hidden className="absolute top-1/2 left-0 h-px w-full -rotate-45 bg-ink" />}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        <p className={`mt-4 text-sm ${soldOut || v.stock_quantity <= 3 ? "text-crimson" : "text-green-800"}`} role="status">
          {soldOut ? "Out of stock" : v.stock_quantity <= 3 ? `Only ${v.stock_quantity} left` : "In stock"}
        </p>

        <div className="mt-4 flex gap-3">
          <div className="flex items-center border border-line">
            <button className="h-11 w-11 disabled:opacity-30" disabled={qty <= 1} onClick={() => setQuantity(qty - 1)} aria-label="Decrease quantity">−</button>
            <span className="w-8 text-center" aria-live="polite">{qty}</span>
            <button className="h-11 w-11 disabled:opacity-30" disabled={qty >= available} onClick={() => setQuantity(qty + 1)} aria-label="Increase quantity">+</button>
          </div>
          <button className="btn flex-1" disabled={available === 0} onClick={() => { cart.add(v!.id, qty, v!.stock_quantity); setQuantity(1); }}>
            {soldOut ? "Out of stock" : available === 0 ? "Max quantity in cart" : "Add to Cart"}
          </button>
        </div>

        <div className="mt-8 border-t border-line text-sm">
          <details className="border-b border-line py-4"><summary className="cursor-pointer">Key ingredients</summary><p className="mt-2 text-muted">Vitamin E and Shea Butter. See the pack for the full ingredient list.</p></details>
          <details className="border-b border-line py-4"><summary className="cursor-pointer">How to apply</summary><p className="mt-2 text-muted">Swipe from the centre of the lips outwards. Blot for a softer veil, or layer for depth.</p></details>
          <details className="border-b border-line py-4"><summary className="cursor-pointer">Shipping &amp; returns</summary><p className="mt-2 text-muted">Free shipping. For returns, contact us through the Help page.</p></details>
        </div>
      </div>
    </div>
  );
}
