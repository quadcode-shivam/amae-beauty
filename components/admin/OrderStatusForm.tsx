"use client";
import { setOrderStatus } from "@/app/admin/actions";
import { ORDER_STATUSES, type OrderStatus } from "@/types";
import { ActionForm } from "./ActionForm";

export function OrderStatusForm({ orderId, status }: { orderId: string; status: OrderStatus }) {
  if (status === "cancelled") return <p className="text-sm text-muted">Cancelled</p>;
  return (
    <ActionForm key={status} action={setOrderStatus.bind(null, orderId)} submit="Update" className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm">Fulfilment
        <select name="status" defaultValue={status} className="field w-auto capitalize">
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
      </label>
    </ActionForm>
  );
}
