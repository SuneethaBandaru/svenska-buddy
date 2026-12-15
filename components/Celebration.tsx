import type { CSSProperties } from "react";
import { burstColours } from "@/lib/burst";

export default function Celebration() {
  const pieces = Array.from({ length: 36 }, (_, i) => i);

  return (
    <div aria-hidden="true" data-testid="celebration" className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((i) => (
        <span key={i} className="confetti-fall"
          style={{
            left: `${(i * 29) % 100}%`,
            width: 8 + (i % 3) * 3,
            height: i % 2 ? 6 : 12,
            background: i % 4 === 0 ? "#005b99" : burstColours[i % burstColours.length] === "#ffffff" ? "#fecc02" : burstColours[i % burstColours.length],
            borderRadius: i % 3 === 0 ? "9999px" : "2px",
            "--x": `${((i * 53) % 120) - 60}px`,
            "--r": `${(i * 83) % 720}deg`,
            "--delay": `${((i * 7) % 10) * 0.06}s`,
          } as CSSProperties} />
      ))}
    </div>
  );
}
