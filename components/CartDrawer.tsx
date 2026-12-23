"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { cart, useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { CartLines, useCartLines } from "./CartLines";
import { CloseIcon } from "./icons";
import { ErrorState } from "./states";

export function CartDrawer() {
  const { drawer } = useStore();
  return drawer ? <Drawer /> : null;
}

function Drawer() {
  const state = useCartLines();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);

  return (
    <dialog ref={ref} onClose={cart.close} onClick={(e) => e.target === ref.current && cart.close()}
      aria-label="Shopping cart" className="m-0 ml-auto h-dvh max-h-dvh w-full max-w-md bg-white p-0 backdrop:bg-ink/40">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-xl">Your <em>bag</em></h2>
          <button onClick={cart.close} aria-label="Close cart" className="p-2"><CloseIcon /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5">
          {state.isEmpty ? (
            <div className="py-20 text-center">
              <p className="font-serif text-xl">Your bag is empty</p>
              <Link href="/products" onClick={cart.close} className="btn mt-6">Shop shades</Link>
            </div>
          ) : state.error ? (
            <div className="py-8"><ErrorState message={state.error} onRetry={state.retry} /></div>
          ) : state.loading ? (
            <div aria-busy="true" className="space-y-3 py-4"><div className="skeleton h-24" /><div className="skeleton h-24" /></div>
          ) : (
            <CartLines state={state} onNavigate={cart.close} />
          )}
        </div>
        {!state.isEmpty && !state.error && (
          <div className="border-t border-line bg-cream p-5">
            <p className="flex justify-between text-sm"><span>Subtotal</span><span>{money(state.subtotal)}</span></p>
            <p className="mt-1 text-xs text-muted">Free shipping. First-order discount is applied at payment.</p>
            {state.blocked || state.loading
              ? <button className="btn mt-4 w-full" disabled>Checkout</button>
              : <Link href="/checkout" onClick={cart.close} className="btn mt-4 w-full">Checkout</Link>}
            <Link href="/cart" onClick={cart.close} className="mt-3 block text-center text-xs underline">View bag</Link>
          </div>
        )}
      </div>
    </dialog>
  );
}
