/** The four things people rate. Shared by the filters, the readings and the review form. */
export const SCALE_KEYS = ["wifi", "outlets", "noise", "seating"] as const;
export type ScaleKey = (typeof SCALE_KEYS)[number];

type Scale = {
  label: string;
  /** Level 1 is levels[0]. */
  levels: readonly string[];
  /** "min": more is better, so a filter sets a floor. "max": less is better, so it sets a ceiling. */
  direction: "min" | "max";
};

export const SCALES: Record<ScaleKey, Scale> = {
  wifi: { label: "Wi-Fi", levels: ["No Wi-Fi", "Weak", "Usable", "Good", "Fast"], direction: "min" },
  outlets: { label: "Outlets", levels: ["None", "A few", "Many"], direction: "min" },
  noise: { label: "Noise", levels: ["Silent", "Quiet", "Moderate", "Lively", "Loud"], direction: "max" },
  seating: { label: "Seating", levels: ["No seats", "Tight", "Some room", "Roomy", "Plenty"], direction: "min" },
};

/** A level needs this many answers before it is shown or filtered on. */
export const MIN_ANSWERS = 3;

export type Reading = { average: number | null; answers: number };
export type Stats = Record<ScaleKey, Reading> & { rating: number | null; reviews: number };
export type Filters = Partial<Record<ScaleKey, number>>;

export const EMPTY_STATS: Stats = {
  rating: null,
  reviews: 0,
  wifi: { average: null, answers: 0 },
  outlets: { average: null, answers: 0 },
  noise: { average: null, answers: 0 },
  seating: { average: null, answers: 0 },
};

/** The level to show, or null while there are too few answers. */
export function levelOf(reading: Reading): number | null {
  if (reading.average === null || reading.answers < MIN_ANSWERS) return null;
  return Math.round(reading.average);
}

/** Levels that narrow the results. The others would let every cafe through. */
export function filterLevels(key: ScaleKey): number[] {
  const { levels, direction } = SCALES[key];
  const all = levels.map((_, i) => i + 1);
  // "Silent only" is left out: it would almost never match anything.
  return direction === "min" ? all.slice(1) : all.slice(1, -1);
}

export function filterText(key: ScaleKey, level: number | undefined): string {
  if (level === undefined) return "Any";
  const { levels, direction } = SCALES[key];
  const name = levels[level - 1];
  if (direction === "max") return `${name} or quieter`;
  return level === levels.length ? name : `${name} or better`;
}

export type Match = "yes" | "no" | "unknown";

/** "no" wins over "unknown": one failed filter rules a cafe out whatever else is missing. */
export function matchFilters(stats: Stats, filters: Filters): Match {
  let result: Match = "yes";
  for (const key of SCALE_KEYS) {
    const wanted = filters[key];
    if (wanted === undefined) continue;
    const level = levelOf(stats[key]);
    if (level === null) {
      result = "unknown";
      continue;
    }
    if (SCALES[key].direction === "min" ? level < wanted : level > wanted) return "no";
  }
  return result;
}

export function parseFilters(params: { get(name: string): string | null }): Filters {
  const filters: Filters = {};
  for (const key of SCALE_KEYS) {
    const value = Number(params.get(key));
    if (filterLevels(key).includes(value)) filters[key] = value;
  }
  return filters;
}
