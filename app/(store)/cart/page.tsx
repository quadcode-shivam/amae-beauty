"use client";
import Link from "next/link";
import { CartLines, useCartLines } from "@/components/CartLines";
import { EmptyState, ErrorState } from "@/components/states";
import { money } from "@/lib/format";

export default function CartPage() {
  const state = useCartLines();
  return (
    <div className="wrap py-10">
      <h1 className="mb-8 text-4xl">Your <em>bag</em></h1>
      {!state.ready ? <div className="skeleton h-40" />
        : state.isEmpty ? <EmptyState title="Your bag is empty" text="Find a shade that feels like you." href="/products" action="Shop shades" />
        : state.error ? <ErrorState message={state.error} onRetry={state.retry} />
        : state.loading ? <div className="space-y-3" aria-busy="true"><div className="skeleton h-24" /><div className="skeleton h-24" /></div>
        : (
          <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
            <CartLines state={state} />
            <aside className="h-fit bg-cream p-6">
              <p className="flex justify-between"><span>Subtotal</span><span>{money(state.subtotal)}</span></p>
              <p className="mt-2 text-xs text-muted">Free shipping. 15% off a first order is applied at payment.</p>
              {state.blocked || state.loading
                ? <button className="btn mt-5 w-full" disabled>Checkout</button>
                : <Link href="/checkout" className="btn mt-5 w-full">Checkout</Link>}
            </aside>
          </div>
        )}
    </div>
  );
}
