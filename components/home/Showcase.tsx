import { getProducts } from "@/lib/catalog";
import { toCards } from "@/lib/cards";
import { ProductCard } from "@/components/ProductCard";

export async function Showcase() {
  const res = await getProducts();
  if (!res.ok) return <p role="alert" className="text-center text-sm text-crimson">{res.error}</p>;
  const cards = toCards(res.data).slice(0, 6);
  if (!cards.length) return <p className="text-center text-sm text-muted">New shades are on their way.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
      {cards.map((c) => <ProductCard key={c.variantId} item={c} variant="showcase" />)}
    </div>
  );
}
