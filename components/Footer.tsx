import Image from "next/image";
import Link from "next/link";
import { Logo } from "./Header";

// Sample answers: confirm each claim before launch.
const faqs = [
  ["Are Amaé products safe for sensitive skin?", "Our lip mousse is made with Vitamin E and Shea Butter. If your skin is sensitive, patch test first and check the ingredient list on the pack."],
  ["Is Amaé cruelty-free?", "Yes. Amaé is a cruelty-free brand."],
  ["What makes Amaé different from other brands?", "We start with Indian skin tones, undertones and weather, then build shades around them."],
  ["Where are your products made?", "Write to us through the Help page and our team will share the details for your product."],
];

const groups = [
  ["Main Pages", [["About", "/about"], ["Products", "/products"], ["Collaborate", "/collaborate"]]],
  ["Utility Pages", [["Contact", "/contact"], ["Cart", "/cart"], ["Wishlist", "/wishlist"]]],
  ["Inner Pages", [["Know Your Skin", "/quiz"], ["Memory Game", "/game"]]],
] as const;

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-linen">
      <section className="wrap grid gap-8 py-14 md:grid-cols-2" aria-labelledby="faq">
        <div>
          <h2 id="faq" className="font-sans text-2xl font-bold">Frequently Asked <span className="font-serif">Questions</span></h2>
          <p className="mt-3 text-sm text-muted">Everything you need to know about Amaé clean, mindful skincare.</p>
          <Image src="/images/monogram.jpg" alt="" width={120} height={133} className="mt-8 ml-10" />
        </div>
        <div>
          {faqs.map(([q, a]) => (
            <details key={q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold">
                {q}<span aria-hidden className="h-2 w-2 shrink-0 rotate-45 border-r border-b border-ink transition group-open:-rotate-[135deg]" />
              </summary>
              <p className="pb-4 text-sm text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>
      <div className="wrap grid gap-10 py-12 sm:grid-cols-3 md:grid-cols-[2.5fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 md:col-span-1">
          <div className="w-fit"><Logo /></div>
          <p className="mt-4 max-w-xs text-sm"><strong>amaé</strong> was born from a simple belief: true luxury in beauty is intentional, refined, and deeply connected to nature.</p>
          <p className="mt-10 flex gap-8 text-sm font-semibold">
            {["Instagram", "Facebook", "LinkedIn"].map((s) => <span key={s}>{s} ↗</span>)}
          </p>
        </div>
        {groups.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <p className="mb-7">{title}</p>
            {links.map(([label, href]) => <Link key={href} href={href} className="mt-4 block text-sm text-muted hover:text-ink">{label}</Link>)}
          </nav>
        ))}
      </div>
      <p aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-[0.28em] text-center font-serif text-[34vw] leading-none text-ink/[0.035] select-none">amaé</p>
      <div aria-hidden className="relative overflow-hidden">
        <div className="marquee flex w-max">
          {[...Array(14)].map((_, i) => (
            <div key={i} className="relative mr-4 h-28 w-28 sm:h-36 sm:w-36 lg:h-44 lg:w-44">
              <Image src={`/images/portrait-${(i % 7) + 1}.jpg`} alt="" fill sizes="180px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
      <div className="wrap relative flex justify-between py-8 text-xs">
        <p className="underline">© 2026 Amaé. All rights reserved</p>
        <a href="#top" className="font-semibold">Back to Top ↑</a>
      </div>
    </footer>
  );
}
