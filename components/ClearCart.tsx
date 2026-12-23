"use client";
import { useEffect } from "react";
import { cart, useStore } from "@/lib/store";

/** Empties the bag once an order is confirmed as paid (covers a lost verify call). */
export function ClearCart({ orderId }: { orderId: string }) {
  const { ready } = useStore();
  useEffect(() => {
    if (!ready || sessionStorage.getItem(`cleared-${orderId}`)) return;
    sessionStorage.setItem(`cleared-${orderId}`, "1");
    cart.clear();
  }, [ready, orderId]);
  return null;
}
