import type { Product } from "@/types";
import type { CardData } from "@/components/ProductCard";

export const toCards = (products: Product[]): CardData[] =>
  products.flatMap((p) =>
    p.product_variants.map((v) => ({
      variantId: v.id, slug: p.slug, name: p.name, shade: v.shade_name, price: v.price, stock: v.stock_quantity,
      image: v.image_url ?? p.images[0] ?? null, swatch: v.swatch_image_url,
    })),
  );
