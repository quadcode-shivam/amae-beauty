import type { Metadata } from "next";
import { Catalogue } from "@/components/Catalogue";
import { ErrorState } from "@/components/states";
import { toCards } from "@/lib/cards";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = { title: "Shop" };

export default async function Products({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category = "all" } = await searchParams;
  const res = await getProducts();
  return (
    <div className="wrap py-8">
      <h1 className="sr-only">Shop</h1>
      {!res.ok ? <ErrorState message={res.error} /> : (
        <Catalogue key={category} category={category}
          items={toCards(res.data.filter((p) => category === "all" || p.category === category))} />
      )}
    </div>
  );
}
