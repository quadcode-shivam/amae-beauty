function Ribbon({ className }: { className: string }) {
  return (
    <div className={`satin absolute left-[-10%] flex h-9 w-[120%] items-center justify-around overflow-hidden whitespace-nowrap text-crimson/60 sm:h-12 ${className}`}>
      {Array.from({ length: 12 }, (_, i) => (
        <span key={i} className="px-6 text-center font-serif text-lg leading-none sm:text-xl">
          amaé<span className="block font-sans text-[6px] tracking-[0.4em]">BEAUTY</span>
        </span>
      ))}
    </div>
  );
}

export function Ribbons() {
  return (
    <div aria-hidden className="relative h-20 overflow-hidden sm:h-32">
      <Ribbon className="top-1" />
      <Ribbon className="top-9 -rotate-3 sm:top-14 sm:-rotate-[4deg]" />
    </div>
  );
}
