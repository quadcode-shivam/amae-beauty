"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { QuoteLine } from "@/types";

export type CartItem = { variantId: string; quantity: number };
type State = { cart: CartItem[]; wishlist: string[]; drawer: boolean; ready: boolean };

const KEY = "amae-store-v1";
const empty: State = { cart: [], wishlist: [], drawer: false, ready: false };
let state = empty;
const listeners = new Set<() => void>();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    state = {
      ...state, ready: true,
      cart: Array.isArray(saved.cart) ? saved.cart : [],
      wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
    };
  } catch {
    state = { ...state, ready: true };
  }
}

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify({ cart: state.cart, wishlist: state.wishlist }));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  if (!state.ready) load();
  listeners.add(l);
  const onStorage = () => { load(); l(); };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

export const useStore = () => useSyncExternalStore(subscribe, () => state, () => empty);

export const cart = {
  add(variantId: string, quantity = 1, stock = 10) {
    const current = state.cart.find((i) => i.variantId === variantId)?.quantity ?? 0;
    cart.setQuantity(variantId, Math.min(current + quantity, stock, 10));
    set({ drawer: true });
  },
  setQuantity(variantId: string, quantity: number) {
    const rest = state.cart.filter((i) => i.variantId !== variantId);
    if (quantity <= 0) return set({ cart: rest });
    const exists = rest.length !== state.cart.length;
    set({ cart: exists ? state.cart.map((i) => (i.variantId === variantId ? { variantId, quantity } : i)) : [...rest, { variantId, quantity }] });
  },
  clear: () => set({ cart: [] }),
  open: () => set({ drawer: true }),
  close: () => set({ drawer: false }),
  toggleWish(id: string) {
    set({ wishlist: state.wishlist.includes(id) ? state.wishlist.filter((w) => w !== id) : [...state.wishlist, id] });
  },
};

/** Live price and stock for the given variants. Refetches when the set of ids changes. */
export function useQuote(ids: string[], nonce = 0) {
  const key = [...ids].sort().join(",");
  const want = `${key}#${nonce}`;
  const [result, setResult] = useState<{ want: string; lines: QuoteLine[]; error: string | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!key) return;
    let live = true;
    fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: key.split(",") }) })
      .then(async (r) => {
        const body = await r.json();
        if (!r.ok) throw new Error(body.error);
        if (live) setResult({ want, lines: body.lines, error: null });
      })
      .catch((e) => live && setResult({ want, lines: [], error: e.message || "Couldn't reach the store." }));
    return () => { live = false; };
  }, [key, want, attempt]);

  const lines = useMemo(() => new Map((result?.lines ?? []).map((l) => [l.variantId, l])), [result]);
  return {
    lines,
    error: key ? (result?.error ?? null) : null,
    loading: Boolean(key) && !result,
    fresh: !key || result?.want === want,
    retry: () => { setResult(null); setAttempt((a) => a + 1); },
  };
}
