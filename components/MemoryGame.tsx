"use client";
import { useEffect, useState } from "react";

const icons = [
  ["💄", "Exfoliate lips gently before a matte shade."], ["💋", "Blot, then reapply for longer wear."],
  ["🪞", "Check shades in natural daylight."], ["🧴", "Sunscreen is the last skincare step."],
  ["🌸", "Dab lip colour on cheeks for a matched flush."], ["💅", "Let each coat dry before the next."],
  ["🖌️", "Wash brushes every week."], ["👁️", "Remove eye makeup with a gentle touch."],
  ["🧼", "Never sleep in your makeup."], ["💧", "Hydrated skin holds makeup better."],
];
const levels = [
  { name: "Easy", pairs: 3, cols: 3, label: "2×3 Grid - 3 Pairs", icon: "✨" },
  { name: "Medium", pairs: 8, cols: 4, label: "4×4 Grid - 8 Pairs", icon: "⚡" },
  { name: "Hard", pairs: 10, cols: 5, label: "5×4 Grid - 10 Pairs", icon: "🔥" },
];
type Level = (typeof levels)[number];

const deal = (pairs: number) => {
  const deck = [...Array(pairs).keys(), ...Array(pairs).keys()];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function MemoryGame() {
  const [level, setLevel] = useState<Level | null>(null);
  const [deck, setDeck] = useState<number[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [tip, setTip] = useState("");
  const won = level !== null && found.length === level.pairs;

  const start = (l: Level) => { setLevel(l); setDeck(deal(l.pairs)); setOpen([]); setFound([]); setMoves(0); setSeconds(0); setTip(""); };

  useEffect(() => {
    if (!level || won) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [level, won]);

  useEffect(() => {
    if (open.length !== 2) return;
    const match = deck[open[0]] === deck[open[1]];
    const t = setTimeout(() => {
      if (match) { setFound((f) => [...f, deck[open[0]]]); setTip(icons[deck[open[0]]][1]); }
      setOpen([]);
    }, match ? 300 : 800);
    return () => clearTimeout(t);
  }, [open, deck]);

  const flip = (i: number) => {
    if (open.length >= 2 || open.includes(i) || found.includes(deck[i])) return;
    if (open.length === 1) setMoves((m) => m + 1);
    setOpen([...open, i]);
  };

  return (
    <section className="min-h-[70dvh] bg-[linear-gradient(135deg,#fde0d9,#d96a70_55%,#9b111e)] px-4 py-12 text-center text-white">
      <h1 className="text-4xl italic sm:text-5xl">💄 Makeup Memory Game</h1>
      <p className="mt-3 text-sm">Match the pairs and discover beauty tips!</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {levels.map((l) => (
          <button key={l.name} onClick={() => start(l)} aria-pressed={level === l} className={`w-32 rounded-lg bg-white p-4 text-ink shadow-lg ${level === l ? "ring-4 ring-crimson" : ""}`}>
            <span aria-hidden className="text-2xl">{l.icon}</span>
            <span className="mt-2 block font-semibold text-crimson">{l.name}</span>
            <span className="block text-[11px] text-muted">{l.label}</span>
          </button>
        ))}
      </div>
      {!level && <p className="mt-6 text-xs">Select a difficulty level to begin</p>}
      {level && (
        <>
          <p className="mt-6 text-sm" role="status">Moves: {moves} · Time: {clock(seconds)}</p>
          {won ? (
            <div className="mx-auto mt-6 max-w-lg rounded-lg bg-white p-6 text-crimson">
              <h2 className="text-3xl italic">🎉 Congratulations! 🎉</h2>
              <p className="mt-2 text-sm">You completed the game in {moves} moves and {clock(seconds)}!</p>
              <div className="mt-4 flex justify-center gap-3">
                <button className="btn !bg-crimson" onClick={() => start(level)}>Play Again</button>
                <button className="btn !bg-crimson" onClick={() => setLevel(null)}>Change Difficulty</button>
              </div>
            </div>
          ) : (
            <div className="mx-auto mt-4 grid max-w-md gap-2" style={{ gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))` }}>
              {deck.map((card, i) => {
                const up = open.includes(i) || found.includes(card);
                return (
                  <button key={i} onClick={() => flip(i)} aria-label={up ? `Card ${i + 1}: ${icons[card][0]}` : `Card ${i + 1}, face down`}
                    className={`aspect-square rounded-lg text-3xl transition ${up ? "bg-white" : "bg-white/30 hover:bg-white/50"}`}>
                    {up ? icons[card][0] : ""}
                  </button>
                );
              })}
            </div>
          )}
          <p className="mt-4 min-h-5 text-sm" aria-live="polite">{tip && `Tip: ${tip}`}</p>
        </>
      )}
    </section>
  );
}
