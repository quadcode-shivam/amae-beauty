"use client";
import { useState } from "react";
import Link from "next/link";
import { Photo } from "./Photo";

type Option = { id: string; title: string; hint: string; swatch: string; result?: string; note?: string; group?: string };

const shades: Option[] = [
  { id: "s1", group: "LIGHT RANGE", title: "Very light with soft pink tone", hint: "(You burn easily, skin looks slightly rosy)", swatch: "#f6d9d2", result: "Porcelain Rose", note: "Light" },
  { id: "s2", group: "LIGHT RANGE", title: "Very light with pale yellow tone", hint: "(Fair but warmer than pink)", swatch: "#f5e1c4", result: "Pale Ivory", note: "Light" },
  { id: "s3", group: "LIGHT RANGE", title: "Light cream / milky beige", hint: "(Neutral light skin, not too pink or yellow)", swatch: "#eed3bb", result: "Milky Beige", note: "Light" },
  { id: "s4", group: "LIGHT–MEDIUM RANGE", title: "Light golden (like turmeric mixed with cream)", hint: "(Warm, slightly yellow glow)", swatch: "#e5bd85", result: "Light Golden", note: "Light Medium" },
  { id: "s5", group: "LIGHT–MEDIUM RANGE", title: "Light sand / soft wheat", hint: "(Balanced Indian tone, slightly muted)", swatch: "#d9ae7e", result: "Soft Wheat", note: "Light Medium" },
  { id: "s6", group: "LIGHT–MEDIUM RANGE", title: "Beige with a hint of gold", hint: "(Classic North Indian tone)", swatch: "#c99a69", result: "Golden Beige", note: "Light Medium" },
];
const veins: Option[] = [
  { id: "cool", title: "Blue or Purple", hint: "Veins appear distinctly blue-violet", swatch: "#e5ecfa", result: "Cool" },
  { id: "warm", title: "Green", hint: "Veins look clearly green — golden or yellow cast", swatch: "#e6f2e2", result: "Warm" },
  { id: "neutral", title: "Mix / Hard to Tell", hint: "Somewhere between blue and green", swatch: "#eceee9", result: "Neutral" },
  { id: "olive", title: "Green + Golden", hint: "Green with golden hints — slightly muted", swatch: "#eef2dc", result: "Olive" },
];
const sun: Option[] = [
  { id: "a", title: "I burn very quickly, rarely tan", hint: "My skin turns red or pink; tanning is very rare", note: "Very low melanin", swatch: "#f8d0ae" },
  { id: "b", title: "I burn first, then tan slightly", hint: "I burn initially but may develop a light tan later", note: "Low melanin", swatch: "#f0b67c" },
  { id: "c", title: "I tan gradually, rarely burn", hint: "I tan but it takes time; burning is uncommon", note: "Medium melanin", swatch: "#d6a866" },
  { id: "d", title: "I tan deeply and easily", hint: "I tan noticeably and quickly after sun exposure", note: "Medium–High melanin", swatch: "#b08552" },
  { id: "e", title: "I rarely burn or change much", hint: "My skin is stable and naturally protected", note: "High melanin", swatch: "#8b6231" },
];
const metals: Option[] = [
  { id: "silver", title: "Silver / White Gold", hint: "Looks brighter and clearer against my skin", swatch: "#cfd0de", result: "Silver" },
  { id: "gold", title: "Gold / Kundan", hint: "Looks richer and more harmonious on me", swatch: "#e5bc3f", result: "Gold" },
  { id: "both", title: "Both Suit Me", hint: "I wear both easily without one overpowering", swatch: "#d9ca93", result: "Both" },
  { id: "oxid", title: "Oxidised / Antique / Earthy", hint: "Earthy metals look best on me", swatch: "#a39268", result: "Earthy" },
];
const priorities: Option[] = [
  { id: "range", title: "Deeper Shade Range", hint: "All 10 Indian shades represented — especially the deeper and olive ends that global brands chronically skip", swatch: "#7a4a30" },
  { id: "match", title: "True Undertone Match", hint: "Products that distinguish warm, olive, and cool — not just “neutral” — for accurate Indian undertone matching", swatch: "#c49a6c" },
  { id: "oxide", title: "Anti-Oxidation Formula", hint: "Products that resist darkening in Indian heat and humidity — protecting against sun-triggered melanin oxidation", swatch: "#e59a3a" },
  { id: "ingr", title: "Indian Skin-First Ingredients", hint: "Formulas with ingredients suited to melanin-rich skin — niacinamide, turmeric, ashwagandha", swatch: "#4f9a4c" },
];

const questions = [
  { key: "Shade", eyebrow: "YOUR SHADE", title: <>Which shade on the <em>Indian spectrum</em> is yours?</>, text: "Look at your skin in natural daylight — before any sun exposure, makeup, or artificial light. Think of your baseline complexion across your inner arm and face.", options: shades },
  { key: "Undertone", eyebrow: "UNDERTONE", title: <>What colour are your <em>wrist veins</em> in natural light?</>, text: "Indian skin undertones are more complex than warm/cool alone — olive is a dominant third category. Extend your inner wrist under natural daylight to check.", options: veins },
  { key: "Sun Response", eyebrow: "MELANIN & OXIDATION", title: <>How does your skin respond to <em>Sun &amp; Heat Exposure?</em></>, text: "Indian skin oxidises differently from Western skin types — it rarely burns but often darkens, tans uneven, or develops post-sun pigmentation. This shapes your formula needs.", options: sun },
  { key: "Jewellery Test", eyebrow: "UNDERTONE CROSS-CHECK", title: <>Which metal <em>elevates</em> your complexion most?</>, text: "In Indian tradition, gold has always been the default — but undertone science tells a more nuanced story. Hold each metal close to your bare face and jawline. Which makes your skin glow?", options: metals },
  { key: "Your Priority", eyebrow: "PRODUCT DEVELOPMENT", title: <>What matters most to you in a <em>beauty product</em> built for Indian skin?</>, text: "Choose the one you care about most — from shade range depth to anti-oxidation formulas built for Indian climate and melanin.", options: priorities },
];

const Callout = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="rounded-r-lg border-l-2 border-crimson bg-white/60 p-4 text-left">
    <p className="text-[10px] tracking-widest text-crimson">{label}</p>
    <p className="mt-1 text-xs leading-relaxed">{children}</p>
  </div>
);
const card = "rounded-2xl border border-line bg-white p-6 text-center";

export function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(string | undefined)[]>([]);

  if (step === questions.length) {
    const shade = shades.find((o) => o.id === answers[0])!;
    const tone = veins.find((o) => o.id === answers[1])!;
    const priority = priorities.find((o) => o.id === answers[4])!;
    const swatches = shades.slice(Math.min(shades.indexOf(shade), 1)).slice(0, 5);
    return (
      <section className="bg-[radial-gradient(ellipse_at_80%_10%,#bb4a50,transparent_55%),radial-gradient(ellipse_at_10%_90%,#bb4a50,#9b0000_60%)] px-5 py-24 text-center text-white">
        <p className="text-[10px] tracking-[0.3em] opacity-60">YOUR SKIN PROFILE · AMAÉ BEAUTY</p>
        <h1 className="mt-6 text-4xl sm:text-6xl">You are <i className="!text-white">{shade.result} · {tone.result}</i></h1>
        <p className="mt-6 text-sm opacity-70">{tone.result} Undertone</p>
        <div aria-hidden className="mt-5 flex justify-center">{swatches.map((s) => <span key={s.id} className="-ml-1 h-9 w-9 rounded-full border-2 border-crimson" style={{ background: s.swatch }} />)}</div>
        <dl className="mx-auto mt-8 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
          {[["INDIAN SHADE", shade.result], ["UNDERTONE", tone.result], ["YOUR PRIORITY", priority.title]].map(([k, v]) => (
            <div key={k} className="bg-white/15 p-5"><dt className="text-[10px] tracking-widest opacity-70">{k}</dt><dd className="mt-2 font-serif text-xl italic">{v}</dd></div>
          ))}
        </dl>
        <p className="mx-auto mt-8 max-w-md text-xs leading-6">Thank you for mapping your place in the Indian skin spectrum. Indian skin is undertone-diverse, melanin-rich, and oxidation-prone — your profile stays in this browser.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button className="btn-light !border-transparent" onClick={() => { setAnswers([]); setStep(0); }}>← Retake Discovery</button>
          <Link href="/products" className="btn">Shop shades</Link>
        </div>
      </section>
    );
  }

  const q = questions[step];
  const picked = answers[step];
  const current = q.options.find((o) => o.id === picked);
  const pick = (id: string) => setAnswers((a) => { const n = [...a]; n[step] = id; return n; });
  const radio = (o: Option, hidden = false) => (
    <input type="radio" name={q.key} checked={picked === o.id} onChange={() => pick(o.id)} className={hidden ? "sr-only" : "h-4 w-4 shrink-0 accent-ink"} />
  );
  const tile = (o: Option) => `cursor-pointer rounded-xl border bg-white/80 transition has-focus-visible:outline-2 has-focus-visible:outline-crimson ${picked === o.id ? "border-crimson" : "border-line"}`;
  const row = (o: Option) => (
    <label key={o.id} className={`flex items-center gap-4 p-4 ${tile(o)}`}>
      <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs text-muted" style={{ background: o.swatch }}>{step === 1 ? "///" : ""}</span>
      <span className="flex-1"><span className="block text-sm">{o.title}</span><span className="block text-[11px] text-muted">{o.hint}</span></span>
      {radio(o)}
    </label>
  );
  const heading = (center = false) => (
    <div className={`relative ${center ? "mx-auto max-w-2xl text-center" : ""}`}>
      <p className="text-[11px] tracking-widest text-crimson">QUESTION 0{step + 1} · {q.eyebrow}</p>
      <h1 className="mt-4 text-3xl leading-tight sm:text-4xl">{q.title}</h1>
      <p className={`mt-5 text-xs leading-6 ${center ? "" : "max-w-sm"}`}>{q.text}</p>
    </div>
  );

  let body: React.ReactNode;
  if (step === 0) {
    const position = current ? (shades.indexOf(current) / (shades.length - 1)) * 45 : 0;
    body = (
      <>
        {heading()}
        <div className="mt-10 grid items-start gap-8 md:grid-cols-2">
          <fieldset className="space-y-3">
            <legend className="sr-only">{q.key}</legend>
            {["LIGHT RANGE", "LIGHT–MEDIUM RANGE"].map((g) => (
              <div key={g} className="space-y-3">
                <p className="pt-2 text-[10px] tracking-widest text-crimson">{g}</p>
                {shades.filter((o) => o.group === g).map(row)}
              </div>
            ))}
          </fieldset>
          <div className={card}>
            <p className="text-[10px] tracking-widest text-muted">YOUR SELECTION</p>
            <p className="mt-3 font-serif text-2xl italic" aria-live="polite">{current?.note ?? "Choose a shade"}</p>
            <div className="relative mx-auto mt-4 aspect-[120/139] w-40 overflow-hidden rounded-xl border border-line"><Photo src="/images/quiz-shade.jpg" alt="" /></div>
            <div aria-hidden className="relative mt-6 h-1 rounded-full bg-[linear-gradient(90deg,#f6e3d3,#d9ae7e,#8b5a33,#4a2412)]">
              <span className="absolute -top-1 h-3 w-3 rounded-full border-2 border-crimson bg-white" style={{ left: `${position}%` }} />
            </div>
            <p className="mt-2 flex justify-between text-[8px] tracking-widest text-muted"><span>LIGHT</span><span>MEDIUM</span><span>DEEP</span></p>
            <div className="mt-6 bg-cream p-4 text-left">
              <p className="text-[10px] tracking-widest text-crimson">SHADE INSIGHT</p>
              <p className="mt-1 text-xs leading-relaxed">The Real Indian Skin Spectrum maps 10 distinct shades — warm-dominant across mid-tones, olive-peaking in tans, and rich-deep at the lower end.</p>
            </div>
          </div>
        </div>
      </>
    );
  } else if (step === 1) {
    body = (
      <>
        <div className="md:ml-[50%]">{heading()}</div>
        <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
          <div className={`${card} !bg-white/70`}>
            <p className="font-serif italic text-crimson">Vein Colour Tell</p>
            <div className="relative mx-auto mt-4 h-40 w-28 overflow-hidden rounded-[45%]"><Photo src="/images/quiz-wrist.jpg" alt="Inner wrist showing veins" /></div>
            <p className="mt-3 text-[10px] tracking-widest text-muted">INNER WRIST</p>
          </div>
          <fieldset className="space-y-3">
            <legend className="sr-only">{q.key}</legend>
            {veins.map(row)}
            <Callout label="INDIAN SKIN SCIENCE">Warm undertones are dominant across Indian mid-tones. Olive — a warm-neutral with a greenish base — peaks in the tan spectrum and is often mislabelled as simply “neutral”.</Callout>
          </fieldset>
        </div>
      </>
    );
  } else if (step === 2) {
    body = (
      <>
        {heading(true)}
        <div aria-hidden className="mx-auto mt-6 grid h-28 max-w-md place-items-center rounded-xl bg-[radial-gradient(circle,#fdf0e6,#f1c986)]">
          <span className="h-11 w-11 rounded-full bg-[#f5b545] shadow-[0_0_24px_#f5b545]" />
        </div>
        <fieldset className="mt-6 flex flex-wrap justify-center gap-3">
          <legend className="sr-only">{q.key}</legend>
          {sun.map((o) => (
            <label key={o.id} className={`w-full p-5 text-center sm:w-[31%] ${tile(o)}`}>
              {radio(o, true)}
              <span aria-hidden className="mx-auto grid h-9 w-9 place-items-center rounded-full text-lg" style={{ background: `${o.swatch}55`, color: o.swatch }}>☀</span>
              <span className="mt-3 block text-sm">{o.title}</span>
              <span className="mt-1 block text-[11px] text-muted">{o.hint}</span>
              <span className="mt-2 block text-[10px] tracking-wide text-crimson/70">{o.note}</span>
            </label>
          ))}
        </fieldset>
        <div className="mx-auto mt-6 max-w-md"><Callout label="WHY THIS MATTERS FOR INDIAN SKIN">Very light tones may burn, but most Indian skin tans or oxidises instead. Medium–deep tones oxidise highly, while deep tones are naturally UV resistant. Oily skin increases oxidation tendency.</Callout></div>
      </>
    );
  } else if (step === 3) {
    body = (
      <div className="grid items-start gap-8 md:grid-cols-[1.3fr_1fr]">
        <div>
          {heading()}
          <fieldset className="mt-6 grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">{q.key}</legend>
            {metals.map(row)}
          </fieldset>
        </div>
        <div className={card}>
          <p className="text-[10px] tracking-widest text-muted">HOW IT WORKS</p>
          <p className="mt-3 font-serif text-2xl italic text-crimson" aria-live="polite">{current?.result ?? "Gold"}</p>
          <div className="relative mx-auto mt-5 aspect-[88/123] w-36 overflow-hidden rounded-[45%]"><Photo src="/images/quiz-jewel.jpg" alt="Gold necklace held against skin" /></div>
          <p className="mt-6 text-xs leading-relaxed">Silver suits cool tones, gold suits warm, both suit neutral, and earthy metals suit olive undertones. This cross-check helps confirm your undertone.</p>
        </div>
      </div>
    );
  } else {
    body = (
      <>
        {heading(true)}
        <fieldset className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
          <legend className="sr-only">{q.key}</legend>
          {priorities.map((o) => (
            <label key={o.id} className={`p-5 ${tile(o)}`}>
              {radio(o, true)}
              <span aria-hidden className="block h-9 w-9 rounded-lg" style={{ background: `${o.swatch}33` }} />
              <span className="mt-4 block text-sm">{o.title}</span>
              <span className="mt-2 block text-[11px] leading-relaxed text-muted">{o.hint}</span>
              <span aria-hidden className="mt-4 block h-0.5" style={{ background: o.swatch }} />
            </label>
          ))}
        </fieldset>
        <p className="mx-auto mt-6 max-w-sm text-center text-[11px]">Your answers stay in this browser. They are not stored or shared.</p>
      </>
    );
  }

  return (
    <section className="bg-linen">
      <div className="bg-white">
        <div className="wrap flex items-center justify-end gap-2 py-4">
          {questions.map((x, i) => <span key={x.key} aria-hidden className={`h-0.5 w-6 ${i <= step ? "bg-crimson" : "bg-blush-deep/50"}`} />)}
          <span className="ml-2 text-[11px] text-muted">Q{step + 1} · {q.key}</span>
        </div>
      </div>
      <div className="wrap relative py-12">
        {step !== 2 && <span aria-hidden className={`pointer-events-none absolute top-10 font-serif text-8xl text-crimson/10 ${step === 1 ? "left-8" : "right-8"} hidden md:block`}>0{step + 1}</span>}
        {body}
      </div>
      <div className="sticky bottom-0 z-10 bg-ink py-4 text-white">
        <div className="wrap flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-sm">
            {step > 0 && <button onClick={() => setStep(step - 1)} className="underline">Back</button>}
            <span><strong>Q{step + 1}</strong> · {q.key}</span>
          </div>
          <button className="btn-light !border-transparent" disabled={!picked} onClick={() => setStep(step + 1)}>{step === questions.length - 1 ? "See My Results →" : "Next Question →"}</button>
        </div>
      </div>
    </section>
  );
}
