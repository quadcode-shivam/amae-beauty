import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { publicClient, serviceClient } from "@/lib/supabase/server";
import type { Product, Variant } from "@/types";

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

const num = (p: Product): Product => ({
  ...p,
  base_price: Number(p.base_price),
  product_variants: (p.product_variants ?? [])
    .map((v: Variant) => ({ ...v, price: Number(v.price) }))
    .sort((a, b) => a.position - b.position || a.sku.localeCompare(b.sku)),
});

/** Returns stock from abandoned checkouts to the shelf. Best effort. */
export async function releaseExpired() {
  try {
    await serviceClient().rpc("release_expired_orders");
  } catch (e) {
    console.error("release_expired_orders failed", e);
  }
}

export const getProducts = cache(async (): Promise<Result<Product[]>> => {
  await connection(); // stock is live: never prerender
  if (!isSupabaseConfigured) return { ok: false, error: "The store is not connected to its database yet." };
  await releaseExpired();
  const { data, error } = await publicClient()
    .from("products")
    .select("*, product_variants(*)")
    .eq("active", true)
    .order("created_at", { ascending: true });
  if (error) {
    console.error("getProducts", error);
    return { ok: false, error: "We couldn't load the products just now. Please try again." };
  }
  return { ok: true, data: (data as Product[]).map(num) };
});

export async function getProductBySlug(slug: string): Promise<Result<Product | null>> {
  const all = await getProducts();
  if (!all.ok) return all;
  return { ok: true, data: all.data.find((p) => p.slug === slug) ?? null };
}
