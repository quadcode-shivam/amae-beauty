import Link from "next/link";
import { Suspense } from "react";
import { Discover } from "@/components/home/Discover";
import { Showcase } from "@/components/home/Showcase";
import { Photo } from "@/components/Photo";
import { Ribbons } from "@/components/Ribbons";
import { BoxIcon, ClockIcon, ReturnIcon, TruckIcon } from "@/components/icons";
import { GridSkeleton } from "@/components/states";

// Card text and positions follow the Figma banner (positions cover the cards drawn into the photo).
const features = [
  { title: "Beauty", at: "left-[10.5%] top-[41.2%]", text: "A quiet pause in the day. Tap, blend, soften. Beauty that settles naturally, like it was always meant to be there." },
  { title: "Formulas", at: "left-[67.9%] top-[13.9%]", text: "Light as air, yet deeply expressive. A cloud-matte veil that allows the lips to breathe, blurring gently into place." },
  { title: "Shades", at: "left-[63.3%] top-[63.1%]", text: "Colors chosen for how they make you feel — intimate, bold, assured — melting into a softly diffused finish." },
];
const trust = [[BoxIcon, "Free Shipping"], [ReturnIcon, "Easy Returns"], [ClockIcon, "24 Hours Service"], [TruckIcon, "Fast Delivery"]] as const;
const spectrum = ["#f6d5cf", "#f2dcc4", "#e6cfba", "#dfbd8c", "#d3a878", "#c4925f", "#a87c3f", "#8a7440", "#7d5232", "#66391f", "#4a2412"];

export default function Home() {
  return (
    <>
      <section className="relative bg-[#eeb2b0]">
        <div className="relative md:aspect-[16/7]">
          <div className="relative aspect-[4/3] md:absolute md:inset-0 md:left-[24%] md:aspect-auto">
            <Photo src="/images/hero.jpg" alt="Air Veil Lip Mousse tube and box on pink satin" priority sizes="100vw" className="object-cover object-[45%_center]" />
          </div>
          <div aria-hidden className="absolute inset-0 hidden md:block md:bg-gradient-to-r md:from-[#eeb2b0] md:from-25% md:via-[#eeb2b0]/60 md:via-40% md:to-60%" />
          <div className="wrap py-8 md:absolute md:inset-0 md:flex md:flex-col md:justify-center md:py-0">
            <p className="text-xs tracking-[0.4em]">JUST DROPPED</p>
            <h1 className="mt-3 font-display leading-none">
              <span className="block text-6xl lg:text-7xl">AIR VEIL</span>
              <span className="mt-2 block text-2xl tracking-[0.25em] lg:text-4xl">LIP MOUSSE</span>
            </h1>
            <p className="mt-4 text-lg">Vitamin E &amp; Shea Butter</p>
            <Link href="/products/air-veil-lip-mousse" className="btn mt-6 w-fit px-12 tracking-[0.15em]">SHOP NOW</Link>
          </div>
        </div>
      </section>

      <Ribbons />

      <section className="wrap pt-4 pb-16">
        <p className="text-center text-sm text-crimson">EXPLORE</p>
        <h2 className="mt-3 mb-10 text-center text-3xl sm:text-4xl">Loved by <em className="!text-ink">many</em>, made for <em className="!text-ink">you</em>.</h2>
        <Suspense fallback={<GridSkeleton />}><Showcase /></Suspense>
      </section>

      <section className="bg-linen py-16">
        <div className="wrap grid items-center gap-10 md:grid-cols-[2fr_3fr]">
          <div>
            <h2 className="text-3xl leading-tight">Effortless <i>Beauty</i><br />Quiet <i>Confidence</i></h2>
            <p className="mt-5 max-w-sm text-xs leading-6">At <strong>amaé</strong>, beauty is more than appearance — it&apos;s presence. A quiet confidence. A feeling that settles in before you even speak.<br />From cloud-matte lip mousse to breathable pigment that blurs seamlessly into the lips, each formula is designed to enhance, not overpower.</p>
            <p className="mt-5 max-w-sm text-xs leading-6"><strong>Amaé</strong> is made for every tone, every mood, every moment.</p>
            <dl className="mt-8 flex divide-x divide-ink/25 text-center">
              <div className="pr-6"><dt className="font-serif text-4xl">12+</dt><dd className="mt-2 text-xs text-muted">Curated Shades</dd></div>
              <div className="pl-6"><dt className="font-serif text-4xl">100%</dt><dd className="mt-2 text-xs text-muted">Cruelty-Free</dd></div>
            </dl>
            <Link href="/about" className="btn mt-8">About Us</Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="relative aspect-[3/4]"><Photo src="/images/editorial-1.jpg" alt="Woman wearing a warm matte lip colour" /></div>
            <div className="relative aspect-[3/4]"><Photo src="/images/editorial-2.jpg" alt="Woman holding an Air Veil tube" /></div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_center,#fff_35%,#f4efe9)] py-20 text-center">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {[240, 420, 620].map((d) => <span key={d} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-ink/5" style={{ width: d, height: d }} />)}
          {["left-[5%] top-[38%]", "left-[30%] top-[10%]", "left-[75%] top-[33%]", "left-[83%] top-[70%]", "left-[27%] top-[78%]", "left-[70%] top-[92%]"].map((p) => <span key={p} className={`absolute h-3 w-3 rounded-full bg-[#c9b8a8]/60 ${p}`} />)}
        </div>
        <div className="wrap relative">
          <p className="mx-auto w-fit rounded-full border border-crimson/30 px-4 py-1 text-[10px] tracking-[0.2em] text-muted">● INDIAN SKIN SPECTRUM · 5 QUESTIONS</p>
          <h2 className="mt-6 text-5xl leading-none sm:text-6xl">Know Your<br /><em>Skin.</em></h2>
          <div aria-hidden className="relative mx-auto my-8 flex max-w-2xl items-center">
            {spectrum.map((c) => <span key={c} className="h-1.5 flex-1" style={{ background: c }} />)}
            <span className="absolute left-1/2 h-16 w-16 -translate-x-1/2 -rotate-6 overflow-hidden rounded-xl shadow-lg"><Photo src="/images/why-model.jpg" alt="" sizes="64px" className="object-cover object-top" /></span>
          </div>
          <p className="mx-auto max-w-md text-xs leading-6">Indian skin is undertone-diverse, melanin-rich, and oxidation-prone — requiring dedicated shade engineering, not imported replication. Help us map yours.</p>
          <Link href="/quiz" className="btn mt-7 !bg-[#1f1512]">Begin Your Discovery →</Link>
          <p className="mt-6 text-xs text-crimson">Anonymous · No account needed · Takes 2 minutes</p>
        </div>
      </section>

      {/* Desktop: the Figma banner with live text cards. Smaller screens: photo plus stacked cards. */}
      <section aria-labelledby="why" className="relative">
        <h2 id="why" className="sr-only">Why Amaé Feels Different? Air Veil Lip Mousse</h2>
        <div className="relative hidden aspect-[840/465] lg:block">
          <Photo src="/images/why-banner.jpg" alt="" sizes="100vw" />
          {features.map((f) => (
            <div key={f.title} className={`absolute flex h-[25.6%] w-[20.6%] flex-col justify-center rounded-lg bg-linen px-[1.6%] shadow-md ${f.at}`}>
              <h3 className="font-sans text-[1.3vw] font-bold 2xl:text-xl">✣ {f.title}</h3>
              <p className="mt-[4%] text-[0.9vw] leading-relaxed text-muted 2xl:text-sm">{f.text}</p>
            </div>
          ))}
        </div>
        <div className="bg-[#b8505a] px-5 py-10 lg:hidden">
          <p aria-hidden className="font-serif text-3xl text-white">Why Amaé Feels<br /><i>Different ?</i></p>
          <p className="mt-2 border-l-4 border-blush-deep pl-3 text-sm text-white">Air Veil Lip Mousse</p>
          <div className="relative mx-auto mt-6 aspect-[260/385] max-w-xs"><Photo src="/images/why-model.jpg" alt="Model wearing a deep rose lip" /></div>
          <div className="mx-auto mt-6 grid max-w-3xl gap-3 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="rounded-lg bg-linen p-4">
                <h3 className="font-sans text-sm font-bold">✣ {f.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="skeleton my-12 h-80" />}><Discover /></Suspense>

      <ul className="wrap grid grid-cols-2 gap-6 bg-[#fefbf6] py-8 text-sm md:grid-cols-4">
        {trust.map(([Icon, label]) => <li key={label} className="flex items-center justify-center gap-3"><Icon />{label}</li>)}
      </ul>

      <section className="mt-8 bg-linen py-16 text-center">
        <div className="wrap">
          <h2 className="text-2xl italic sm:text-3xl">Beauty is personal. So is Amaé</h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-6">We welcome your thoughts, whether you&apos;re choosing a shade or sharing how it felt. Reach out — we&apos;re listening.</p>
          <Link href="/contact" className="btn-light mt-8 !border-transparent">Speak to Amaé</Link>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="mb-8 text-center text-2xl italic">Amaé shots</h2>
        <div className="mx-auto grid max-w-5xl grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="relative aspect-[207/369]"><Photo src={`/images/reel-${i}.jpg`} alt={`Creator wearing lip colour, clip ${i}`} /></div>
          ))}
        </div>
      </section>
    </>
  );
}
