import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="wrap py-10">
      <h1 className="mb-8 text-4xl">Check<em>out</em></h1>
      <CheckoutForm />
    </div>
  );
}
