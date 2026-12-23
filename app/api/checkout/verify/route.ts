import { NextResponse } from "next/server";
import { razorpayKeys } from "@/lib/env";
import { hmacMatches } from "@/lib/razorpay";
import { serviceClient } from "@/lib/supabase/server";
import { verifySchema } from "@/lib/validation";

/** The only browser-facing path to "paid", and only with a valid signature. */
export async function POST(req: Request) {
  const parsed = verifySchema.safeParse(await req.json().catch(() => null));
  const keys = razorpayKeys();
  if (!parsed.success || !keys) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const b = parsed.data;

  const db = serviceClient();
  const { data: order } = await db
    .from("orders")
    .select("id, payment_provider_id")
    .eq("id", b.orderId)
    .eq("access_token", b.token)
    .maybeSingle();

  // Sign over the Razorpay order id we stored, so another order's receipt cannot be replayed here.
  if (
    !order?.payment_provider_id ||
    order.payment_provider_id !== b.razorpay_order_id ||
    !hmacMatches(keys.keySecret, `${order.payment_provider_id}|${b.razorpay_payment_id}`, b.razorpay_signature)
  ) {
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  const { data: status, error } = await db.rpc("mark_order_paid", { p_order_id: order.id, p_payment_id: b.razorpay_payment_id });
  if (error) {
    console.error("mark_order_paid", error);
    return NextResponse.json({ error: "Payment received but not yet recorded. Do not pay again." }, { status: 500 });
  }
  return NextResponse.json({ status });
}
