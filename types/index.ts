export type Variant = {
  id: string;
  product_id: string;
  shade_name: string;
  shade_hex: string;
  sku: string;
  price: number;
  stock_quantity: number;
  image_url: string | null;
  swatch_image_url: string | null;
  position: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  base_price: number;
  images: string[];
  active: boolean;
  product_variants: Variant[];
};

export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled" | "refund_required";
export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItem = {
  id: string;
  product_name: string;
  shade_name: string;
  quantity: number;
  unit_price: number;
};

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: { line1: string; line2?: string; city: string; state: string; pincode: string };
  subtotal: number;
  discount: number;
  total_amount: number;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  payment_provider_id: string | null;
  created_at: string;
  order_items: OrderItem[];
};

/** One cart line as the server currently sees it. */
export type QuoteLine = {
  variantId: string;
  slug: string;
  name: string;
  shade: string;
  image: string | null;
  price: number;
  stock: number;
};
