import Image from "next/image";

/** Fill-parent image. Remote URLs added in admin are loaded directly, not proxied. */
export function Photo({ src, alt, className = "object-cover", sizes = "(max-width: 768px) 50vw, 33vw", priority = false }: {
  src: string | null | undefined; alt: string; className?: string; sizes?: string; priority?: boolean;
}) {
  if (!src) return <div className="absolute inset-0 grid place-items-center bg-cream font-serif text-muted italic">amaé</div>;
  return <Image src={src} alt={alt} fill sizes={sizes} quality={90} priority={priority} unoptimized={src.startsWith("http")} className={className} />;
}
