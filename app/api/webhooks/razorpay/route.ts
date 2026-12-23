import { NextResponse } from "next/server";
import { hmacMatches } from "@/lib/razorpay";
import { serviceClient } from "@/lib/supabase/server";

/**
 * Razorpay calls this even if the buyer closes the tab after paying.
 * Subscribe to "order.paid". Failed attempts need no action: the buyer can retry,
 * and an unpaid reservation expires by itself.
 */
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const raw = await req.text();
  if (!secret || !hmacMatches(secret, raw, req.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  const event = JSON.parse(raw);
  if (event.event !== "order.paid") return NextResponse.json({ ok: true });

  const rzpOrder = event.payload.order.entity;
  const payment = event.payload.payment.entity;
  const db = serviceClient();
  const { data: order, error } = await db
    .from("orders").select("id, total_amount").eq("payment_provider_id", rzpOrder.id).maybeSingle();
  if (error) return NextResponse.json({ error: "Retry later" }, { status: 500 });
  if (!order) return NextResponse.json({ ok: true });
  if (payment.amount !== Math.round(Number(order.total_amount) * 100) || payment.currency !== "INR") {
    console.error("Webhook amount mismatch for order", order.id);
    return NextResponse.json({ ok: true });
  }
  const { error: paidError } = await db.rpc("mark_order_paid", { p_order_id: order.id, p_payment_id: payment.id });
  if (paidError) return NextResponse.json({ error: "Retry later" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
