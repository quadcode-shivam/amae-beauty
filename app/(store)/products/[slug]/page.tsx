import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductDetail } from "@/components/ProductDetail";
import { ErrorState } from "@/components/states";
import { toCards } from "@/lib/cards";
import { getProductBySlug } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ shade?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const res = await getProductBySlug((await params).slug);
  return res.ok && res.data ? { title: res.data.name, description: res.data.description } : {};
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { shade }] = await Promise.all([params, searchParams]);
  const res = await getProductBySlug(slug);
  if (!res.ok) return <div className="wrap py-20"><ErrorState message={res.error} /></div>;
  if (!res.data) notFound();
  const related = toCards([res.data]).filter((c) => c.variantId !== shade && c.stock > 0).slice(0, 4);

  return (
    <div className="wrap py-10">
      <ProductDetail key={shade} product={res.data} initialShade={shade} />
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-8 text-center text-3xl">Other <em>shades</em></h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((c) => <ProductCard key={c.variantId} item={c} />)}</div>
        </section>
      )}
    </div>
  );
}
