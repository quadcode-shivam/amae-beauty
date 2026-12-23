import { NextResponse } from "next/server";
import { releaseExpired } from "@/lib/catalog";
import { isSupabaseConfigured, razorpayKeys } from "@/lib/env";
import { createRazorpayOrder } from "@/lib/razorpay";
import { serviceClient } from "@/lib/supabase/server";
import { checkoutSchema } from "@/lib/validation";

const fail = (error: string, status: number, extra: object = {}) =>
  NextResponse.json({ error, ...extra }, { status });

/** Reserves stock, prices the order from the database, opens a Razorpay order. */
export async function POST(req: Request) {
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 400, { field: parsed.error.issues[0].path.at(-1) });

  const keys = razorpayKeys();
  if (!isSupabaseConfigured || !keys) return fail("Online payment is not set up yet. Please try again later.", 503);

  const { customer, items } = parsed.data;
  const { name, email, phone, ...address } = customer;
  const db = serviceClient();
  await releaseExpired();

  const { data: order, error } = await db.rpc("create_order", {
    p_customer: { name, email, phone, address },
    p_items: items.map((i) => ({ variant_id: i.variantId, quantity: i.quantity })),
  });

  if (error) {
    const out = /OUT_OF_STOCK:([0-9a-f-]+):(\d+)/.exec(error.message);
    if (out) return fail("Some items just sold out. Your cart has been updated.", 409, { variantId: out[1], available: Number(out[2]) });
    if (error.message.includes("UNAVAILABLE")) return fail("An item in your cart is no longer available.", 409);
    if (error.message.includes("BAD_QUANTITY")) return fail("You can order up to 10 of each shade.", 400);
    console.error("create_order", error);
    return fail("We couldn't place your order. Please try again.", 500);
  }

  // The amount comes from the database total, never from the browser.
  const amount = Math.round(Number(order.total_amount) * 100);
  try {
    const rzp = await createRazorpayOrder(keys, amount, order.order_number);
    const { error: saveError } = await db.from("orders").update({ payment_provider_id: rzp.id }).eq("id", order.id);
    if (saveError) throw saveError;
    return NextResponse.json({
      orderId: order.id, token: order.access_token, orderNumber: order.order_number,
      razorpayOrderId: rzp.id, amount, keyId: keys.keyId,
    });
  } catch (e) {
    console.error("payment initiation", e);
    await db.rpc("release_order", { p_order_id: order.id, p_reason: "failed" });
    return fail("The payment service is unavailable. You have not been charged.", 502);
  }
}
