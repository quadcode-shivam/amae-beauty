import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/Photo";

export const metadata: Metadata = { title: "Collaborate" };

const metrics = [
  ["metric-team", "50+", "A growing community of conscious beauty lovers", "Loved by customers across the globe, amaé Beauty is redefining skincare with clean, intentional formulations designed for real results."],
  ["metric-lips", "96%", "Rated 5 stars by customers worldwide", "Discover why amaé Beauty has become a trusted name in modern skincare."],
];
const pills = [["🎬", "Creator", "Creator collaboration"], ["🎨", "MakeUp Artist", "Makeup artist collaboration"]];

export default function Collaborate() {
  return (
    <>
      <section className="bg-[radial-gradient(ellipse_at_top,#fde3dd,transparent_65%)] py-24 text-center">
        <h1 className="text-3xl sm:text-4xl">Ready To <i>Build</i><br />Together?</h1>
        <Link href="/contact?subject=Open%20positions" className="btn mt-16">See Open Positions</Link>
      </section>
      <section className="wrap py-10 text-center">
        <h2 className="text-3xl">Collaborate with <i>Amaé</i></h2>
        <div className="mx-auto mt-8 grid max-w-2xl gap-4 sm:grid-cols-2">
          {pills.map(([icon, label, subject]) => (
            <Link key={label} href={`/contact?subject=${encodeURIComponent(subject)}`} className="border border-ink/40 py-4 font-semibold transition hover:bg-linen"><span aria-hidden>{icon}</span> {label}</Link>
          ))}
        </div>
        <div className="relative mx-auto mt-8 aspect-[515/500] max-w-2xl"><Photo src="/images/collab-team.jpg" alt="Three collaborators talking" sizes="(max-width: 768px) 100vw, 672px" /></div>
      </section>
      <section className="wrap pb-16 text-center">
        <h2 className="text-2xl">A team built on<br /><i className="text-3xl">trust, talent, and momentum</i></h2>
        <p className="mt-5 text-sm">Join a company where smart people solve hard problems together—and enjoy the ride.</p>
        <div className="mx-auto mt-10 grid max-w-3xl gap-8 sm:grid-cols-2">
          {metrics.map(([img, n, title, text]) => (
            <div key={img} className="overflow-hidden rounded-xl pb-8 shadow-[0_8px_30px_rgb(0_0_0/0.1)]">
              <div className="relative h-40"><Photo src={`/images/${img}.jpg`} alt="" className={img === "metric-lips" ? "object-contain p-4" : "object-cover"} /></div>
              <p className="mt-6 font-serif text-4xl">{n}</p>
              <p className="mt-4 px-4 text-xs font-bold">{title}</p>
              <p className="mt-2 px-4 text-xs">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
