"use client";
import Link from "next/link";
import { useEffect } from "react";
import { cart, useQuote, useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { Photo } from "./Photo";

/** Cart contents joined with live server data. Shared by drawer, cart page and checkout. */
export function useCartLines(nonce = 0) {
  const { cart: items, ready } = useStore();
  const quote = useQuote(items.map((i) => i.variantId), nonce);
  const lines = items.flatMap((i) => {
    const info = quote.lines.get(i.variantId);
    return info ? [{ ...i, ...info }] : [];
  });
  const subtotal = lines.reduce((s, l) => s + l.price * Math.min(l.quantity, l.stock), 0);
  const blocked = lines.some((l) => l.quantity > l.stock);
  return { ...quote, ready, lines, subtotal, blocked, isEmpty: ready && items.length === 0 };
}

export function CartLines({ state, onNavigate }: { state: ReturnType<typeof useCartLines>; onNavigate?: () => void }) {
  const { lines, fresh } = state;
  const { cart: items } = useStore();
  const known = state.lines.length;

  // Drop lines for products that were removed or unpublished.
  useEffect(() => {
    if (!fresh || state.error || state.loading || known === items.length) return;
    const ids = new Set(lines.map((l) => l.variantId));
    items.filter((i) => !ids.has(i.variantId)).forEach((i) => cart.setQuantity(i.variantId, 0));
  }, [fresh, known, items, lines, state.error, state.loading]);

  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => (
        <li key={l.variantId} className="flex gap-4 py-4">
          <div className="relative h-24 w-20 shrink-0 bg-white"><Photo src={l.image} alt="" className="object-contain" sizes="80px" /></div>
          <div className="min-w-0 flex-1">
            <Link href={`/products/${l.slug}?shade=${l.variantId}`} onClick={onNavigate} className="font-serif">{l.shade}</Link>
            <p className="text-xs text-muted">{l.name} · {money(l.price)}</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="flex items-center border border-line">
                <button className="h-8 w-8" onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)} aria-label={`Decrease ${l.shade}`}>−</button>
                <span className="w-8 text-center text-sm" aria-live="polite">{l.quantity}</span>
                <button className="h-8 w-8 disabled:opacity-30" disabled={l.quantity >= Math.min(l.stock, 10)} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)} aria-label={`Increase ${l.shade}`}>+</button>
              </div>
              <button className="text-xs underline" onClick={() => cart.setQuantity(l.variantId, 0)}>Remove</button>
            </div>
            {l.quantity > l.stock && (
              <p role="alert" className="mt-2 text-xs text-crimson">
                {l.stock === 0 ? "Sold out. Please remove it." : <>Only {l.stock} left. <button className="underline" onClick={() => cart.setQuantity(l.variantId, l.stock)}>Update</button></>}
              </p>
            )}
          </div>
          <p className="text-sm">{money(l.price * l.quantity)}</p>
        </li>
      ))}
    </ul>
  );
}
