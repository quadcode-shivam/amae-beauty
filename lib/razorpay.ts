import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export function hmacMatches(secret: string, payload: string, signature: string) {
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function createRazorpayOrder(
  keys: { keyId: string; keySecret: string },
  amountPaise: number,
  receipt: string,
): Promise<{ id: string }> {
  // RAZORPAY_API_BASE exists so automated tests can point at a local stub.
  const base = process.env.RAZORPAY_API_BASE ?? "https://api.razorpay.com";
  const res = await fetch(`${base}/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, payment_capture: 1 }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status}`);
  return res.json();
}
