import type { Metadata } from "next";
import Image from "next/image";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = { title: "Help" };

const help = [
  ["Can I cancel or edit my order?", "Write to us with your order ID as soon as possible. We can help until it ships."],
  ["Start a return", "Send your order ID and the reason through the form below."],
  ["Product Recommendations", "Take the Know Your Skin discovery for a starting point."],
  ["What is your return policy?", "Send us a message with your order ID and our team will confirm what applies."],
  ["How do I file a claim with Shipping?", "Tell us what happened using the form below, with your order ID."],
];
const tiles = [["📦", "Track order", "Order tracking"], ["⚠️", "Report issue", "Report an issue"]];

export default async function Contact({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
  const { subject } = await searchParams;
  return (
    <div className="wrap py-12">
      <Image src="/images/support.jpg" alt="" width={300} height={260} className="mx-auto" priority />
      <div className="mt-4 text-center">
        <h1 className="text-2xl">Are you a customer who needs help?<br />That&apos;s what the <span className="text-crimson">Amaé</span> Team is for.</h1>
        <p className="mx-auto mt-6 max-w-md text-sm">Feel free to reach out to us at any time. We&apos;re here to help with orders, product questions, and any feedback you may have.</p>
        <p className="mx-auto mt-5 max-w-xl text-sm">Our customer service team can assist by email, Monday through Friday, from <strong>9AM</strong> to <strong>5PM</strong> IST (excluding holidays). We will aim to get back to you within 2 business days.</p>
      </div>
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_minmax(0,32rem)_1fr]">
        <Image src="/images/support-side.jpg" alt="" width={220} height={176} className="hidden justify-self-end lg:block" />
        <div className="mx-auto w-full max-w-lg lg:col-start-2">
          <div className="grid items-start gap-3 sm:grid-cols-2">
            {help.map(([q, a]) => (
              <details key={q} className="group rounded border border-line p-4 text-xs shadow-sm">
                <summary className="flex cursor-pointer list-none justify-between gap-2 font-semibold">{q}<span aria-hidden className="text-muted group-open:rotate-90">›</span></summary>
                <p className="mt-2 text-muted">{a}</p>
              </details>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {tiles.map(([icon, label, s]) => (
              <a key={label} href={`/contact?subject=${encodeURIComponent(s)}#form`} className="rounded border border-line py-4 text-center text-xs font-semibold shadow-sm hover:border-ink">
                <span aria-hidden className="mb-2 block text-2xl">{icon}</span>{label}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-10 grid items-end gap-6 lg:grid-cols-[1fr_minmax(0,32rem)_1fr]">
        <section id="form" className="mx-auto w-full max-w-lg rounded border border-line p-5 lg:col-start-2">
          <h2 className="border-b border-line pb-3 font-sans text-lg font-semibold">Contact us</h2>
          <ContactForm key={subject} subject={subject} />
        </section>
        <Image src="/images/support-phone.jpg" alt="" width={230} height={208} className="hidden lg:block" />
      </div>
      <div className="mt-12 text-center">
        <Image src="/images/support-team.jpg" alt="" width={280} height={215} className="mx-auto" />
        <p className="font-serif"><span className="text-crimson">Amaé</span> team is always there for you.</p>
      </div>
    </div>
  );
}
