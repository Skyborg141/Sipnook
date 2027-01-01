import type { ScaleKey } from "@/lib/scales";

/**
 * Each scale is drawn from small pieces that light up one by one:
 * signal bars, wall sockets, sound waves and stools. Level 1 lights none of them.
 */
export const pieceCount = (key: ScaleKey) => (key === "outlets" ? 2 : 4);

const WAVE = [6, 11, 16, 22];

export function Piece({ scale, index, lit }: { scale: ScaleKey; index: number; lit: boolean }) {
  const className = lit ? "piece lit" : "piece";
  if (scale === "outlets") {
    return (
      <svg className={className} viewBox="0 0 22 24" width="22" height="24" aria-hidden="true">
        <circle className="shape" cx="11" cy="12" r="9.5" />
        <circle className="hole" cx="7.5" cy="12" r="1.9" />
        <circle className="hole" cx="14.5" cy="12" r="1.9" />
      </svg>
    );
  }
  if (scale === "seating") {
    return (
      <svg className={className} viewBox="0 0 14 24" width="14" height="24" aria-hidden="true">
        <rect className="shape" x="1" y="7" width="12" height="4.5" rx="2.25" />
        <path className="leg" d="M3.8 12.5 2.6 21M10.2 12.5 11.4 21" />
      </svg>
    );
  }
  const height = scale === "wifi" ? 6 + index * 5 : WAVE[index];
  const y = scale === "wifi" ? 22 - height : 12 - height / 2;
  const width = scale === "wifi" ? 7 : 4;
  return (
    <svg className={className} viewBox="0 0 11 24" width="11" height="24" aria-hidden="true">
      <rect className="shape" x={(11 - width) / 2} y={y} width={width} height={height} rx={scale === "wifi" ? 1 : 2} />
    </svg>
  );
}

export function Glyph({ scale, level }: { scale: ScaleKey; level: number | null }) {
  return (
    <span className="glyph" data-empty={level === null || undefined}>
      {Array.from({ length: pieceCount(scale) }, (_, i) => (
        <Piece key={i} scale={scale} index={i} lit={level !== null && i < level - 1} />
      ))}
    </span>
  );
}
