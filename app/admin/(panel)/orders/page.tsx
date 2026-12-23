import Link from "next/link";
import { OrderStatusForm } from "@/components/admin/OrderStatusForm";
import { requireAdmin } from "@/lib/admin";
import { releaseExpired } from "@/lib/catalog";
import { dateTime, money } from "@/lib/format";
import type { Order } from "@/types";

const PAGE = 20;

export default async function Orders({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { db } = await requireAdmin();
  await releaseExpired();
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const { data, count, error } = await db
    .from("orders").select("*, order_items(*)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  if (error) throw new Error(error.message);
  const orders = data as Order[];

  return (
    <>
      <h1 className="mb-6 text-3xl">Customer <em>orders</em></h1>
      {!orders.length && <p className="text-sm text-muted">No orders yet.</p>}
      {orders.map((o) => (
        <article key={o.id} className="mb-4 border border-line bg-white p-5 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg">{o.order_number} <span className="ml-2 font-sans text-xs text-muted">{dateTime(o.created_at)}</span></h2>
            <p>
              <span className={`mr-3 px-2 py-1 text-xs capitalize ${o.payment_status === "paid" ? "bg-green-100" : o.payment_status === "refund_required" ? "bg-crimson text-white" : "bg-neutral-100"}`}>{o.payment_status.replace("_", " ")}</span>
              <strong>{money(Number(o.total_amount))}</strong>
            </p>
          </div>
          <div className="my-3 grid gap-4 sm:grid-cols-2">
            <div>
              <p>{o.customer_name}</p>
              <p className="text-muted">{o.customer_email} · {o.customer_phone}</p>
              <p className="text-muted">{[o.shipping_address.line1, o.shipping_address.line2, o.shipping_address.city, o.shipping_address.state, o.shipping_address.pincode].filter(Boolean).join(", ")}</p>
            </div>
            <ul>{o.order_items.map((i) => <li key={i.id}>{i.product_name} · {i.shade_name} × {i.quantity} <span className="text-muted">@ {money(Number(i.unit_price))}</span></li>)}</ul>
          </div>
          <OrderStatusForm orderId={o.id} status={o.order_status} />
        </article>
      ))}
      <nav className="flex justify-between text-sm">
        {page > 1 ? <Link href={`?page=${page - 1}`}>← Newer</Link> : <span />}
        {page * PAGE < (count ?? 0) && <Link href={`?page=${page + 1}`}>Older →</Link>}
      </nav>
    </>
  );
}
