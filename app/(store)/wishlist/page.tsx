"use client";
import { ProductCard } from "@/components/ProductCard";
import { EmptyState, ErrorState, GridSkeleton } from "@/components/states";
import { useQuote, useStore } from "@/lib/store";

export default function Wishlist() {
  const { wishlist, ready } = useStore();
  const quote = useQuote(wishlist);
  const items = wishlist.flatMap((id) => {
    const l = quote.lines.get(id);
    return l ? [{ variantId: id, slug: l.slug, name: l.name, shade: l.shade, price: l.price, stock: l.stock, image: l.image, swatch: null }] : [];
  });
  return (
    <div className="wrap py-10">
      <h1 className="mb-8 text-4xl">Your <em>wishlist</em></h1>
      {!ready || quote.loading ? <GridSkeleton count={4} />
        : quote.error ? <ErrorState message={quote.error} onRetry={quote.retry} />
        : !items.length ? <EmptyState title="Nothing saved yet" text="Tap the heart on a shade to keep it here." href="/products" action="Browse shades" />
        : <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{items.map((i) => <ProductCard key={i.variantId} item={i} />)}</div>}
    </div>
  );
}
