import type { CSSProperties } from "react";

const words = [
  { text: "Hej!", x: -250, y: -165 },
  { text: "Tack!", x: 235, y: -175 },
  { text: "Fika ☕", x: -265, y: 165 },
  { text: "Välkommen", x: 225, y: 175 },
  { text: "Bra jobbat!", x: 0, y: -205 },
];

export default function HeroBurst() {
  return (
    <div aria-hidden="true" data-testid="hero-burst" className="pointer-events-none absolute inset-0 z-0">
      {words.map((w, i) => (
        <span key={w.text} className="burst-out hidden sm:block"
          style={{ "--x": `${w.x}px`, "--y": `${w.y}px`, "--r": `${i % 2 ? 4 : -4}deg`, "--delay": `${0.15 + i * 0.08}s` } as CSSProperties}>
          <span lang="sv" className="burst-float whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-base font-bold text-sweden-navy shadow-lg"
            style={{ "--delay": `${0.15 + i * 0.08}s` } as CSSProperties}>
            {w.text}
          </span>
        </span>
      ))}
    </div>
  );
}
