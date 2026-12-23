"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cart, useStore } from "@/lib/store";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon } from "./icons";

const main = [["About", "/about"], ["Products", "/products"], ["Help", "/contact"]];
const categories = [
  ["New + Best Sellers", "/products"], ["Makeup", "/products?category=makeup"], ["Skincare", "/products?category=skincare"],
  ["Hair", "/products?category=hair"], ["Fragrance", "/products?category=fragrance"],
];

export function Logo() {
  return (
    <span className="block text-center leading-none">
      <span className="block font-serif text-3xl tracking-tight">amaé</span>
      <span className="block text-[8px] tracking-[0.45em]">BEAUTY</span>
    </span>
  );
}

export function Header() {
  const { cart: items, wishlist } = useStore();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <header>
      <p className="bg-ink px-4 py-2.5 text-center text-xs text-white">15% Off Your First Order, Applied Automatically At Checkout.</p>
      <div className="wrap grid grid-cols-[1fr_auto_1fr] items-center py-3">
        <div>
          <button className="p-2 md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
          <nav className="hidden gap-5 text-sm md:flex">
            {main.map(([label, href]) => <Link key={href} href={href} className="hover:text-crimson">{label}</Link>)}
          </nav>
        </div>
        <Link href="/" aria-label="amaé beauty home"><Logo /></Link>
        <div className="flex justify-end gap-1">
          <Link href="/products#search" className="p-2" aria-label="Search"><SearchIcon /></Link>
          <Link href="/wishlist" className="relative hidden p-2 sm:block" aria-label={`Wishlist, ${wishlist.length} items`}>
            <HeartIcon filled={wishlist.length > 0} />
          </Link>
          <button onClick={cart.open} className="relative p-2" aria-label={`Cart, ${count} items`}>
            <BagIcon />
            {count > 0 && <span className="absolute top-0 right-0 grid h-4 min-w-4 place-items-center rounded-full bg-crimson px-1 text-[10px] text-white">{count}</span>}
          </button>
        </div>
      </div>
      {(path === "/" || path === "/quiz") && (<nav aria-label="Categories" className="border-y border-ink/70">
        <div className="wrap flex gap-7 overflow-x-auto py-2.5 text-sm whitespace-nowrap [scrollbar-width:none] md:justify-center">
          {categories.map(([label, href]) => <Link key={label} href={href} className="hover:text-crimson">{label}</Link>)}
          <Link href="/quiz" className={`hover:text-crimson ${path === "/quiz" ? "text-crimson" : ""}`}><span className="text-crimson">✦</span> Discover</Link>
        </div>
      </nav>)}
      {open && (
        <nav className="border-b border-line bg-cream md:hidden" onClick={() => setOpen(false)}>
          {[...main, ["Wishlist", "/wishlist"], ["Collaborate", "/collaborate"], ["Memory game", "/game"]].map(([label, href]) => (
            <Link key={href} href={href} className="block border-b border-line px-6 py-3 text-sm">{label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
