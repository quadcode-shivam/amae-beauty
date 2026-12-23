import Link from "next/link";
import { Photo } from "@/components/Photo";
import { getProducts } from "@/lib/catalog";
import { money } from "@/lib/format";

export async function Discover() {
  const res = await getProducts();
  const product = res.ok ? res.data[0] : undefined;
  return (
    <section className="bg-[#fef7f5] py-10">
      <div className="wrap grid items-center gap-10 md:grid-cols-2">
        <div className="relative aspect-[445/308]"><Photo src="/images/angled-tubes.jpg" alt="Air Veil shades laid out at an angle" sizes="(max-width: 768px) 100vw, 50vw" /></div>
        <div>
          <h2 className="text-3xl">Discover amaé&apos;s<br />Quiet Confidence.</h2>
          <p className="mt-3 font-serif leading-relaxed">Effortless shades. Refined textures.<br />Lip color that speaks<br />without trying.</p>
          <Link href="/products" className="btn mt-6">Explore ↗</Link>
          {product && (
            <Link href={`/products/${product.slug}`} className="mt-8 flex w-64 gap-3 bg-white p-2 shadow-sm">
              <span className="relative h-24 w-20 shrink-0 bg-cream"><Photo src="/images/shade-velvet-dune-swatch.jpg" alt="" className="object-contain" sizes="80px" /></span>
              <span className="flex flex-1 flex-col justify-between py-1 text-sm">
                <span>{product.name}</span>
                <span className="flex justify-between"><span>{money(product.base_price)}</span><span aria-hidden>→</span></span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
