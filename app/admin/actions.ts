"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { sessionClient } from "@/lib/supabase/server";
import { ORDER_STATUSES } from "@/types";

export type FormState = { error?: string; ok?: string };

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { error: "Supabase is not configured. See the README." };
  const db = await sessionClient();
  const { error } = await db.auth.signInWithPassword({
    email: String(form.get("email") ?? ""),
    password: String(form.get("password") ?? ""),
  });
  if (error) return { error: "Wrong email or password." };
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) {
    await db.auth.signOut();
    return { error: "This account does not have admin access." };
  }
  redirect("/admin");
}

export async function logout() {
  const db = await sessionClient();
  await db.auth.signOut();
  redirect("/admin/login");
}

const imageUrl = z.string().trim().max(500).refine((s) => s === "" || s.startsWith("/images/") || /^https:\/\/\S+$/.test(s), "Image must be an https:// URL or start with /images/");
const price = z.coerce.number().positive("Price must be above 0").max(1_000_000);

const productSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug may use lowercase letters, numbers and hyphens"),
  description: z.string().trim().max(3000),
  category: z.enum(["makeup", "skincare", "hair", "fragrance"]),
  base_price: price,
  images: z.string().transform((s) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)).pipe(z.array(imageUrl).max(10)),
});

const variantSchema = z.object({
  shade_name: z.string().trim().min(1, "Shade name is required").max(80),
  shade_hex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a shade colour"),
  sku: z.string().trim().min(1, "SKU is required").max(60),
  price,
  stock_quantity: z.coerce.number().int("Stock must be a whole number").min(0, "Stock cannot be negative").max(1_000_000),
  image_url: imageUrl.transform((s) => s || null),
  swatch_image_url: imageUrl.default("").transform((s) => s || null),
});

const dbError = (e: { code?: string; message: string }) => {
  if (e.code === "23505") return "That slug or SKU is already in use.";
  console.error(e);
  return "Could not save. Please try again.";
};

const refresh = () => revalidatePath("/", "layout");

export async function createProduct(_: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const raw = Object.fromEntries(form);
  const product = productSchema.safeParse(raw);
  if (!product.success) return { error: product.error.issues[0].message };
  const variant = variantSchema.safeParse({ ...raw, price: raw.base_price });
  if (!variant.success) return { error: variant.error.issues[0].message };

  const { data, error } = await db.from("products").insert(product.data).select("id").single();
  if (error) return { error: dbError(error) };
  const { error: variantError } = await db.from("product_variants").insert({ ...variant.data, product_id: data.id });
  if (variantError) {
    await db.from("products").delete().eq("id", data.id);
    return { error: dbError(variantError) };
  }
  refresh();
  redirect(`/admin/products/${data.id}`);
}

export async function updateProduct(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const parsed = productSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { error } = await db.from("products").update({ ...parsed.data, active: form.get("active") === "on" }).eq("id", id);
  if (error) return { error: dbError(error) };
  refresh();
  return { ok: "Product saved." };
}

export async function addVariant(productId: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const parsed = variantSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { error } = await db.from("product_variants").insert({ ...parsed.data, product_id: productId });
  if (error) return { error: dbError(error) };
  refresh();
  return { ok: "Shade added." };
}

export async function updateVariant(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const parsed = variantSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { stock_quantity, ...rest } = parsed.data;
  const expected = Number(form.get("expected_stock"));

  // Write stock only if the admin changed it, and only if no sale happened since the page loaded.
  let query = db.from("product_variants").update(stock_quantity === expected ? rest : { ...rest, stock_quantity }).eq("id", id);
  if (stock_quantity !== expected) query = query.eq("stock_quantity", expected);
  const { data, error } = await query.select("id");
  if (error) return { error: dbError(error) };
  refresh();
  if (!data.length) return { error: "Stock changed while you were editing (a sale may have happened). Check the new number and save again." };
  return { ok: "Saved." };
}

const statusErrors: Record<string, string> = {
  NOT_PAID: "This order is not paid, so it can't move forward.",
  ALREADY_CANCELLED: "Cancelled orders can't be changed.",
  ALREADY_DELIVERED: "Delivered orders can't be cancelled.",
};

export async function setOrderStatus(orderId: string, _: FormState, form: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const status = z.enum(ORDER_STATUSES).safeParse(form.get("status"));
  if (!status.success) return { error: "Unknown status" };
  const { error } = await db.rpc("admin_set_order_status", { p_order_id: orderId, p_status: status.data });
  if (error) return { error: statusErrors[error.message] ?? "Could not update the order." };
  refresh();
  return { ok: "Status updated." };
}
