"use client";
import Link from "next/link";
import { cart, useStore } from "@/lib/store";
import { money } from "@/lib/format";
import { HeartIcon } from "./icons";
import { Photo } from "./Photo";

export type CardData = {
  variantId: string; slug: string; name: string; shade: string; price: number;
  stock: number; image: string | null; swatch: string | null;
};

/** "showcase" is the home page tile; "shop" is the catalogue card with a bag button. */
export function ProductCard({ item, variant = "shop" }: { item: CardData; variant?: "shop" | "showcase" }) {
  const { wishlist, cart: items } = useStore();
  const wished = wishlist.includes(item.variantId);
  const inCart = items.find((i) => i.variantId === item.variantId)?.quantity ?? 0;
  const soldOut = item.stock <= 0;
  const maxed = !soldOut && inCart >= Math.min(item.stock, 10);
  const href = `/products/${item.slug}?shade=${item.variantId}`;
  const showcase = variant === "showcase";

  return (
    <article className={`group relative flex flex-col ${showcase ? "text-center" : ""}`}>
      <Link href={href} className={`relative block aspect-[10/11] overflow-hidden ${showcase ? "bg-white" : "rounded-lg bg-[#fef8f7]"}`}>
        <Photo src={item.image} alt={`${item.name} in ${item.shade}`} className={`object-contain mix-blend-multiply ${showcase ? "" : "p-6"} ${soldOut ? "opacity-40" : ""}`} />
        {item.swatch && item.swatch !== item.image && (
          <span className="absolute inset-0 bg-white opacity-0 transition duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
            <Photo src={item.swatch} alt="" className="object-contain" />
          </span>
        )}
        {soldOut && <span className="absolute top-3 left-3 bg-ink px-2 py-1 text-[11px] text-white">Sold out</span>}
        {!soldOut && item.stock <= 3 && <span className="absolute top-3 left-3 bg-crimson px-2 py-1 text-[11px] text-white">Only {item.stock} left</span>}
      </Link>
      <button onClick={() => cart.toggleWish(item.variantId)} aria-pressed={wished} aria-label={`Save ${item.shade} to wishlist`}
        className={`absolute top-3 right-3 rounded-full bg-white p-1.5 ${wished ? "text-crimson" : "text-ink"}`}>
        <HeartIcon filled={wished} />
      </button>
      {showcase ? (
        <>
          <h3 className="mt-3 text-xl"><Link href={href}>{item.shade}</Link></h3>
          <p className="mt-1 text-sm">{money(item.price)}</p>
          <Link href={href} className="mt-3 block bg-linen py-3 text-sm transition lg:opacity-0 lg:group-hover:opacity-100 lg:focus:opacity-100">View Product</Link>
        </>
      ) : (
        <>
          <h3 className="mt-3 font-sans text-xs font-semibold tracking-wide uppercase"><Link href={href}>{item.name}</Link></h3>
          <p className="mt-1 text-xs text-muted">{item.shade}</p>
          <p className="mt-3 text-sm">{money(item.price)}</p>
          <button onClick={() => cart.add(item.variantId, 1, item.stock)} disabled={soldOut || maxed}
            className="mt-3 min-h-10 w-full border border-ink/60 text-xs tracking-wide uppercase transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:border-line disabled:bg-transparent disabled:text-neutral-400">
            {soldOut ? "Out of stock" : maxed ? "Max in bag" : "Add to bag"}
          </button>
        </>
      )}
    </article>
  );
}
