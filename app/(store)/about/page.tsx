import type { Metadata } from "next";
import { Photo } from "@/components/Photo";

export const metadata: Metadata = { title: "Our Story" };

const wide = "(max-width: 640px) 100vw, 70vw";
const collage = [
  ["story-1", "A wide smile", "aspect-[498/228]"], ["story-2", "Soft everyday colour", "aspect-[227/228]"],
  ["story-3", "Close-up of a soft rose lip", "aspect-square"], ["story-4", "Lip colour beside a pink flower", "aspect-[498/228]"],
];

export default function About() {
  return (
    <>
      <section className="bg-[radial-gradient(ellipse_at_top_right,#fde0da,transparent_55%),radial-gradient(ellipse_at_bottom_left,#fde0da,transparent_55%)] py-12 text-center">
        <div className="wrap">
          <p className="text-sm text-crimson">OUR STORY</p>
          <h1 className="mt-4 text-3xl sm:text-4xl">Beauty That Feels Like <em>You</em></h1>
          <div className="relative mx-auto mt-10 aspect-[2/1] max-w-5xl overflow-hidden rounded"><Photo src="/images/story-team.jpg" alt="A woman in glasses in a busy studio" sizes="100vw" priority /></div>
          <p className="mx-auto mt-10 max-w-3xl text-sm leading-7">Amaé was created with a quiet belief— Beauty should feel like belonging. Not something that changes you, but something that brings you back to yourself. A feeling of ease. Comfort in your own skin. A confidence that feels calm, yet deeply powerful. Every Amaé product begins with intention— thoughtfully designed for Indian undertones, real climates, and everyday moments. It doesn&apos;t sit on you, it settles into you. When beauty feels personal, it stays.<br />Because the most powerful beauty is the one that aligns with you— not transforms you.</p>
        </div>
      </section>
      <section className="bg-linen py-16">
        <div className="wrap grid items-center gap-10 md:grid-cols-[1fr_0.8fr_1fr]">
          <div>
            <h2 className="text-4xl leading-tight">Beauty<br />that <em>grows</em><br />with you</h2>
            <dl className="mt-8 flex divide-x divide-ink/25 text-center">
              <div className="pr-6"><dt className="font-serif text-3xl">12+</dt><dd className="mt-2 text-[10px] tracking-wide text-muted uppercase">Curated shades</dd></div>
              <div className="pl-6"><dt className="font-serif text-3xl">100%</dt><dd className="mt-2 text-[10px] tracking-wide text-muted uppercase">Cruelty free</dd></div>
            </dl>
          </div>
          <div className="relative mx-auto aspect-[181/305] w-full max-w-72"><Photo src="/images/story-product.jpg" alt="Lip tubes on a pool of red colour with cherries" /></div>
          <p className="text-sm leading-7">Amaé is built with a long horizon in mind — rooted in intention, shaped by emotional awareness, and designed to remain relevant over time.<br />We create products that integrate into real life— quietly, consistently, and effortlessly.<br />Growing beyond beauty, into a world of rituals, self-expression, and personal luxury.<br />Because beauty is not one moment. It moves— and Amaé is designed to move with it.</p>
        </div>
      </section>
      <section className="grid items-center gap-8 py-16 md:grid-cols-2">
        <div className="relative aspect-[429/277]"><Photo src="/images/story-founder.jpg" alt="Abhibhuti Bhatt, founder of Amaé Beauty" sizes="(max-width: 768px) 100vw, 50vw" /></div>
        <div className="px-5 text-sm leading-7 md:pr-12">
          <h2 className="font-sans font-bold">From the Founder</h2>
          <p>Beauty starts with you— not with the right shade or a perfect look. It begins with how you want to feel.<br />Amaé was created to bring it back to you— in its most natural, intuitive form.<br />Easy to wear. Easy to feel.<br />A little more you, a little more at ease.<br />Entirely your own.</p>
          <p aria-hidden className="mt-4 -rotate-6 font-sign text-5xl text-crimson">Abhibhuti</p>
          <p className="mt-2 text-crimson">— Abhibhuti Bhatt</p>
          <p className="pl-5 text-[9px] tracking-widest uppercase">Founder of Amaé Beauty</p>
        </div>
      </section>
      <section className="wrap pb-14 text-center">
        <p className="font-hand text-xl">Beauty is personal.</p>
        <h2 className="mb-8 !font-hand text-5xl text-crimson">so is amaé</h2>
        <div className="grid gap-4 sm:grid-cols-[500fr_229fr]">
          {collage.slice(0, 2).map(([n, alt, ratio]) => <div key={n} className={`relative sm:aspect-auto sm:h-64 lg:h-80 ${ratio}`}><Photo src={`/images/${n}.jpg`} alt={alt} sizes={wide} /></div>)}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-[230fr_500fr]">
          {collage.slice(2).map(([n, alt, ratio]) => <div key={n} className={`relative sm:aspect-auto sm:h-64 lg:h-80 ${ratio}`}><Photo src={`/images/${n}.jpg`} alt={alt} sizes={wide} /></div>)}
        </div>
      </section>
      <div className="relative h-20 sm:aspect-[842/128] sm:h-auto"><Photo src="/images/silk-banner.jpg" alt="Just as you are" sizes="100vw" /></div>
    </>
  );
}
