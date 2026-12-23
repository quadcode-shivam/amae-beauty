import { z } from "zod";

const text = (label: string, max = 120) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`);

export const cartItemsSchema = z
  .array(z.object({ variantId: z.guid(), quantity: z.number().int().min(1).max(10) }))
  .min(1, "Your cart is empty")
  .max(20);

export const customerSchema = z.object({
  name: text("Name"),
  email: z.string().trim().max(160).pipe(z.email("Enter a valid email")),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number"),
  line1: text("Address", 200),
  line2: z.string().trim().max(200).optional().default(""),
  city: text("City", 80),
  state: text("State", 80),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit PIN code"),
});

export const checkoutSchema = z.object({ customer: customerSchema, items: cartItemsSchema });

export const orderRefSchema = z.object({ orderId: z.guid(), token: z.guid() });

export const verifySchema = orderRefSchema.extend({
  razorpay_order_id: z.string().max(80),
  razorpay_payment_id: z.string().max(80),
  razorpay_signature: z.string().max(200),
});

export const contactSchema = z.object({
  name: text("Name"),
  email: z.string().trim().max(160).pipe(z.email("Enter a valid email")),
  subject: text("Subject", 160),
  message: text("Message", 2000),
});
