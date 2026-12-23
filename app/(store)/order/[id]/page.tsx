import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClearCart } from "@/components/ClearCart";
import { money } from "@/lib/format";
import { serviceClient } from "@/lib/supabase/server";
import { orderRefSchema } from "@/lib/validation";
import type { Order, PaymentStatus } from "@/types";

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const headline: Record<PaymentStatus, [string, string]> = {
  paid: ["Thank you", "Your payment is confirmed. We'll start preparing your order."],
  pending: ["Payment pending", "We haven't received confirmation yet. Refresh in a moment. If money left your account, don't pay again."],
  failed: ["Payment failed", "You have not been charged for this order. Your bag is saved."],
  cancelled: ["Order cancelled", "This order was not completed."],
  refund_required: ["Refund due", "We received your payment but couldn't fulfil the order. Our team will refund you."],
};

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ token?: string }> }) {
  const [{ id }, { token }] = await Promise.all([params, searchParams]);
  const ref = orderRefSchema.safeParse({ orderId: id, token });
  if (!ref.success) notFound();

  // The secret token in the link stops anyone else reading this order.
  const { data, error } = await serviceClient()
    .from("orders").select("*, order_items(*)")
    .eq("id", ref.data.orderId).eq("access_token", ref.data.token).maybeSingle();
  if (error) throw new Error("Order lookup failed");
  if (!data) notFound();
  const order = data as Order;
  const [title, text] = headline[order.payment_status];

  return (
    <div className="wrap max-w-2xl py-14">
      {order.payment_status === "paid" && <ClearCart orderId={order.id} />}
      <h1 className="text-center text-4xl italic">{title}</h1>
      <p className="mt-3 text-center text-sm text-muted">{text}</p>
      <div className="mt-8 bg-cream p-6">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div><dt className="label">Order ID</dt><dd>{order.order_number}</dd></div>
          <div><dt className="label">Payment</dt><dd className="capitalize">{order.payment_status.replace("_", " ")}</dd></div>
          <div><dt className="label">Fulfilment</dt><dd className="capitalize">{order.order_status}</dd></div>
          <div><dt className="label">Ship to</dt><dd>{order.customer_name}, {order.shipping_address.city} {order.shipping_address.pincode}</dd></div>
        </dl>
        <ul className="mt-6 divide-y divide-line border-t border-line text-sm">
          {order.order_items.map((i) => (
            <li key={i.id} className="flex justify-between py-3"><span>{i.product_name} · {i.shade_name} × {i.quantity}</span><span>{money(i.unit_price * i.quantity)}</span></li>
          ))}
        </ul>
        {Number(order.discount) > 0 && <p className="flex justify-between border-t border-line pt-3 text-sm text-crimson"><span>First-order discount</span><span>−{money(Number(order.discount))}</span></p>}
        <p className="mt-3 flex justify-between border-t border-line pt-3 font-medium"><span>Total</span><span>{money(Number(order.total_amount))}</span></p>
      </div>
      <div className="mt-6 text-center"><Link href="/products" className="btn">Continue shopping</Link></div>
    </div>
  );
}
