import type { Place } from "@/lib/places/types";
import { levelOf, SCALE_KEYS, SCALES, type Stats } from "@/lib/scales";
import { Glyph } from "./glyph";

/** In a list, scales without enough answers are left out. The cafe panel shows all four. */
export function Readings({ stats, large = false }: { stats: Stats; large?: boolean }) {
  const shown = large ? SCALE_KEYS : SCALE_KEYS.filter((key) => levelOf(stats[key]) !== null);
  if (shown.length === 0) return null;
  return (
    <dl className={large ? "readings readings-large" : "readings"}>
      {shown.map((key) => {
        const level = levelOf(stats[key]);
        const { answers } = stats[key];
        return (
          <div key={key} className="reading">
            <dt>{SCALES[key].label}</dt>
            <dd>
              <Glyph scale={key} level={level} />
              <span className={level === null ? "reading-text unknown" : "reading-text"}>
                {level === null ? "Not enough reviews" : SCALES[key].levels[level - 1]}
              </span>
              {large && <span className="muted">{answers === 1 ? "1 answer" : `${answers} answers`}</span>}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function Rating({ stats }: { stats: Stats }) {
  if (stats.rating === null) return <span className="muted">No reviews yet</span>;
  return (
    <span className="rating">
      <Star /> <strong>{stats.rating.toFixed(1)}</strong>{" "}
      <span className="muted">{stats.reviews === 1 ? "1 review here" : `${stats.reviews} reviews here`}</span>
    </span>
  );
}

export function GoogleRating({ place }: { place: Place }) {
  if (place.googleRating === null) return null;
  return (
    <span className="rating">
      <strong>{place.googleRating.toFixed(1)}</strong>{" "}
      <span className="muted">on Google ({(place.googleRatingCount ?? 0).toLocaleString("en")})</span>
    </span>
  );
}

export function OpenStatus({ openNow }: { openNow: boolean | null }) {
  if (openNow === null) return null;
  return <span className={openNow ? "open" : "closed"}>{openNow ? "Open now" : "Closed now"}</span>;
}

export function Star() {
  return (
    <svg className="star" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.2 5.8L10 14.5l-5.2 2.9L6 11.6l-4.3-4 5.8-.7z" />
    </svg>
  );
}
