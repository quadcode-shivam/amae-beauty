import { NextResponse } from "next/server";
import { serviceClient } from "@/lib/supabase/server";
import { orderRefSchema } from "@/lib/validation";

/** Buyer closed the payment window: put the reserved stock back. */
export async function POST(req: Request) {
  const parsed = orderRefSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const db = serviceClient();
  const { data: order } = await db
    .from("orders").select("id")
    .eq("id", parsed.data.orderId).eq("access_token", parsed.data.token)
    .maybeSingle();
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const { data: released, error } = await db.rpc("release_order", { p_order_id: order.id });
  if (error) return NextResponse.json({ error: "Could not cancel" }, { status: 500 });
  return NextResponse.json({ released });
}
