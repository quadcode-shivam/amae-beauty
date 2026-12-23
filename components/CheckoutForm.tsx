"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { money } from "@/lib/format";
import { cart } from "@/lib/store";
import { useCartLines } from "./CartLines";
import { Photo } from "./Photo";
import { EmptyState, ErrorState } from "./states";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open(): void; on(event: string, cb: (r: { error: { description?: string } }) => void): void };
  }
}

const loadRazorpay = () =>
  new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => { s.remove(); reject(new Error("Couldn't load the payment window. Check your connection.")); };
    document.body.appendChild(s);
  });

const post = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong.");
  return data;
};

const fields = [
  { name: "name", label: "Full name", autoComplete: "name", wide: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "phone", label: "Mobile number", type: "tel", autoComplete: "tel-national", pattern: "[6-9][0-9]{9}", title: "10-digit Indian mobile number" },
  { name: "line1", label: "Address", autoComplete: "address-line1", wide: true },
  { name: "line2", label: "Apartment, landmark (optional)", autoComplete: "address-line2", wide: true, optional: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "state", label: "State", autoComplete: "address-level1" },
  { name: "pincode", label: "PIN code", autoComplete: "postal-code", pattern: "[1-9][0-9]{5}", title: "6-digit PIN code" },
];

export function CheckoutForm() {
  const router = useRouter();
  const [nonce, setNonce] = useState(0);
  const state = useCartLines(nonce);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const failure = useRef<string | null>(null);

  if (done) return <p role="status" className="py-20 text-center">Confirming your order…</p>;
  if (!state.ready) return <div className="skeleton h-96" />;
  if (state.isEmpty) return <EmptyState title="Your bag is empty" text="Add a shade before checking out." href="/products" action="Shop shades" />;
  if (state.error) return <ErrorState message={state.error} onRetry={state.retry} />;

  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError(null);
    failure.current = null;
    try {
      await loadRazorpay();
      const order = await post("/api/checkout", { customer, items: state.lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })) });
      const ref = { orderId: order.orderId, token: order.token };
      const finish = () => { setDone(true); router.push(`/order/${order.orderId}?token=${order.token}`); };
      const rzp = new window.Razorpay!({
        key: order.keyId,
        order_id: order.razorpayOrderId,
        amount: order.amount,
        currency: "INR",
        name: "amaé beauty",
        description: `Order ${order.orderNumber}`,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        theme: { color: "#9b111e" },
        // Close the window before the 15-minute stock reservation ends.
        timeout: 14 * 60,
        handler: async (r: RazorpayResponse) => {
          setDone(true);
          try {
            await post("/api/checkout/verify", { ...ref, ...r });
            cart.clear();
          } catch {
            // The webhook still records a real payment; the order page shows the live status.
          }
          finish();
        },
        modal: {
          ondismiss: async () => {
            await post("/api/checkout/cancel", ref).catch(() => {});
            setError(failure.current ? `Payment failed: ${failure.current} You have not been charged for this order.` : "Payment cancelled. Your bag is saved.");
            setBusy(false);
            setNonce((n) => n + 1);
          },
        },
      });
      rzp.on("payment.failed", (r) => { failure.current = r.error.description ?? "The payment was declined."; });
      rzp.open();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
      setNonce((n) => n + 1); // refresh stock in case something sold out
    }
  }

  return (
    <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
      <form method="post" onSubmit={pay} className="grid content-start gap-4 sm:grid-cols-2">
        <h2 className="text-xl sm:col-span-2">Shipping details</h2>
        {fields.map((f) => (
          <label key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
            <span className="label">{f.label}</span>
            <input name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} pattern={f.pattern} title={f.title} required={!f.optional} maxLength={160} className="field" />
          </label>
        ))}
        {error && <p role="alert" className="border border-crimson/30 bg-cream p-3 text-sm text-crimson sm:col-span-2">{error}</p>}
        <button className="btn sm:col-span-2" disabled={busy || state.loading || state.blocked}>
          {busy ? "Please wait…" : "Pay securely with Razorpay"}
        </button>
        <p className="text-xs text-muted sm:col-span-2">Test mode: no real money is charged.</p>
      </form>

      <aside className="h-fit bg-cream p-6">
        <h2 className="text-xl">Order summary</h2>
        {state.loading ? <div className="skeleton mt-4 h-24 !bg-white" /> : (
          <ul className="mt-4 space-y-3">
            {state.lines.map((l) => (
              <li key={l.variantId} className="flex gap-3 text-sm">
                <span className="relative h-14 w-12 shrink-0 bg-white"><Photo src={l.image} alt="" className="object-contain" sizes="48px" /></span>
                <span className="flex-1">{l.shade} × {l.quantity}
                  {l.quantity > l.stock && <span className="block text-xs text-crimson">{l.stock ? `Only ${l.stock} left` : "Sold out"}. <a href="/cart" className="underline">Edit bag</a></span>}
                </span>
                <span>{money(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 flex justify-between border-t border-line pt-4"><span>Subtotal</span><span>{money(state.subtotal)}</span></p>
        <p className="mt-1 flex justify-between text-sm text-muted"><span>Shipping</span><span>Free</span></p>
        <p className="mt-3 text-xs text-muted">First order? 15% comes off automatically and shows in the payment window.</p>
      </aside>
    </div>
  );
}
