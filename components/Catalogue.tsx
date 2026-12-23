"use client";
import Link from "next/link";
import { useState } from "react";
import { Photo } from "./Photo";
import { ProductCard, type CardData } from "./ProductCard";
import { EmptyState } from "./states";

const categories = ["all", "makeup", "skincare", "hair", "fragrance"];

export function Catalogue({ items, category }: { items: CardData[]; category: string }) {
  const [open, setOpen] = useState(category !== "all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const [inStock, setInStock] = useState(false);

  const q = query.trim().toLowerCase();
  const shown = items.filter((i) => (!inStock || i.stock > 0) && `${i.shade} ${i.name}`.toLowerCase().includes(q));
  if (sort === "low") shown.sort((a, b) => a.price - b.price);
  if (sort === "high") shown.sort((a, b) => b.price - a.price);
  if (sort === "name") shown.sort((a, b) => a.shade.localeCompare(b.shade));

  return (
    <>
      <div id="search" className="mb-5 flex justify-end">
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex items-center gap-3 rounded border border-line px-4 py-2 text-xs">
          Filter
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z" /></svg>
        </button>
      </div>
      {open && (
        <div className="mb-8 space-y-4 border border-line p-4">
          <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c} href={c === "all" ? "/products" : `/products?category=${c}`} aria-current={c === category ? "page" : undefined}
                className={`rounded-full border px-4 py-1.5 text-sm capitalize ${c === category ? "border-ink bg-ink text-white" : "border-line"}`}>{c}</Link>
            ))}
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search shades" aria-label="Search shades" className="field max-w-xs" />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="accent-crimson" />In stock only</label>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="field ml-auto w-auto">
              <option value="featured">Featured</option><option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option><option value="name">Shade name</option>
            </select>
          </div>
        </div>
      )}
      {!items.length ? (
        <EmptyState title="Nothing here yet" text="We're still crafting this collection." href="/products" action="Shop all" />
      ) : !shown.length ? (
        <EmptyState title="No products found" text="Try another shade name or clear the filters." href="/products" action="View all" />
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          <div className="relative min-h-64 overflow-hidden rounded-xl bg-crimson">
            <Photo src="/images/new-post.jpg" alt="New post: Amaé lip colour editorial" />
          </div>
          {shown.map((i) => <ProductCard key={i.variantId} item={i} />)}
        </div>
      )}
    </>
  );
}
