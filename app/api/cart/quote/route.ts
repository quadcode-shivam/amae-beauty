import { NextResponse } from "next/server";
import { z } from "zod";
import { getProducts } from "@/lib/catalog";
import type { QuoteLine } from "@/types";

const schema = z.object({ ids: z.array(z.string().max(64)).max(50) });

/** Current prices and stock for the variants in a cart. */
export async function POST(req: Request) {
  const body = schema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const products = await getProducts();
  if (!products.ok) return NextResponse.json({ error: products.error }, { status: 503 });

  const wanted = new Set(body.data.ids);
  const lines: QuoteLine[] = products.data.flatMap((p) =>
    p.product_variants
      .filter((v) => wanted.has(v.id))
      .map((v) => ({
        variantId: v.id, slug: p.slug, name: p.name, shade: v.shade_name,
        image: v.image_url ?? p.images[0] ?? null, price: v.price, stock: v.stock_quantity,
      })),
  );
  return NextResponse.json({ lines });
}
