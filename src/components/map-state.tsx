"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { NearbyCafe } from "@/app/api/cafes/route";
import { DEFAULT_CENTER, DEFAULT_RADIUS, distanceBetween, type LatLng } from "@/lib/geo";
import { matchFilters, parseFilters, SCALE_KEYS, type Filters } from "@/lib/scales";

export type Pin = LatLng & { id: string; name: string; faded?: boolean };

/** Where the map should look. A new object moves the map, even to the same place. */
export type Camera =
  | { kind: "area"; center: LatLng; radius: number }
  | { kind: "points"; points: LatLng[] }
  | { kind: "point"; point: LatLng };

export type ApproximateLocation = LatLng & { city: string | null };

type Search = {
  center: LatLng;
  radius: number;
  rank: "distance" | "popularity";
  query: string;
  /** Made by the app on arrival, so a better location may replace it. */
  automatic: boolean;
  title: string;
};

type Result = { search: Search; attempt: number; cafes: NearbyCafe[]; error: string | null };
export type ListedCafe = NearbyCafe & { distance: number | null };
export type Sort = "distance" | "rating";

/** How long to wait for an answer to the location prompt before showing something anyway. */
const LOCATION_PATIENCE = 6000;

// Survives a trip to the sign-in page, which unmounts the map.
let remembered: { search: Search; me: LatLng | null; filters: Filters } | null = null;

async function fetchCafes(search: Search, signal: AbortSignal): Promise<Pick<Result, "cafes" | "error">> {
  try {
    const response = await fetch("/api/cafes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...search.center, radius: search.radius, rank: search.rank, query: search.query }),
      signal,
    });
    const data = await response.json();
    return response.ok ? { cafes: data.cafes, error: null } : { cafes: [], error: data.error };
  } catch {
    return { cafes: [], error: "The search didn't go through. Check your connection, then try again." };
  }
}

function useMapState(approximate: ApproximateLocation | null) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [me, setMe] = useState<LatLng | null>(() => remembered?.me ?? null);
  const [search, setSearch] = useState<Search | null>(() => remembered?.search ?? null);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [filters, setFilterState] = useState<Filters>(() => (params.size ? parseFilters(params) : (remembered?.filters ?? {})));
  const [openOnly, setOpenOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("distance");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Pin | null>(null);
  const [savedPins, setSavedPins] = useState<Pin[] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationProblem, setLocationProblem] = useState<string | null>(null);
  const [camera, setCamera] = useState<Camera>(() => ({
    kind: "area",
    center: remembered?.search.center ?? approximate ?? DEFAULT_CENTER,
    radius: remembered?.search.radius ?? DEFAULT_RADIUS,
  }));

  const runSearch = useCallback((next: Search, moveMap: boolean) => {
    setSearch(next);
    setHoveredId(null);
    if (moveMap) setCamera({ kind: "area", center: next.center, radius: next.radius });
  }, []);

  const searchAround = useCallback(
    (center: LatLng, title: string, automatic: boolean) =>
      runSearch({ center, radius: DEFAULT_RADIUS, rank: "distance", query: "", automatic, title }, true),
    [runSearch],
  );

  /** Used when the browser won't say where the person is. */
  const searchApproximately = useCallback(() => {
    if (approximate) searchAround(approximate, approximate.city ? `Cafés near ${approximate.city}` : "Cafés in your area", true);
    else searchAround(DEFAULT_CENTER, "Cafés in central Rajshahi", true);
  }, [approximate, searchAround]);

  const resultRef = useRef(result);
  const searchRef = useRef(search);
  const pathRef = useRef(pathname);
  useEffect(() => {
    resultRef.current = result;
    searchRef.current = search;
    pathRef.current = pathname;
    if (search) remembered = { search, me, filters };
  }, [result, search, pathname, me, filters]);

  /** Ask for the exact location. `asked` is true when the person pressed the button. */
  const locate = useCallback(
    (asked: boolean) => {
      const giveUp = (problem: string) => {
        setLocating(false);
        setLocationProblem(problem);
        if (!searchRef.current) searchApproximately();
      };
      if (!navigator.geolocation) {
        giveUp("This browser can't share your location.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const here = { lat: coords.latitude, lng: coords.longitude };
          setLocating(false);
          setLocationProblem(null);
          setMe(here);
          // Don't pull the map away from something the person has since searched for or opened.
          const current = searchRef.current;
          if (asked) router.push("/");
          if (asked || !current) searchAround(here, "Cafés near you", !asked);
          else if (current.automatic && pathRef.current === "/") searchAround(here, "Cafés near you", true);
        },
        (error) =>
          giveUp(
            error.code === error.PERMISSION_DENIED
              ? "Location is blocked. Allow it in your browser's site settings to see cafés around you."
              : "Your exact location couldn't be found.",
          ),
        { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 },
      );
    },
    [router, searchApproximately, searchAround],
  );

  // On arrival: ask for the location straight away, and don't leave the page empty while the prompt is open.
  useEffect(() => {
    if (remembered) return;
    locate(false);
    const timer = setTimeout(() => {
      if (!searchRef.current) searchApproximately();
    }, LOCATION_PATIENCE);
    return () => clearTimeout(timer);
  }, [locate, searchApproximately]);

  // After a new review the old list stays up while a fresh one loads. After an error there is nothing to keep.
  const showing = result !== null && result.search === search && (result.attempt === attempt || !result.error);
  const upToDate = search !== null && result?.search === search && result.attempt === attempt;
  // Results are only fetched when their list is on screen, since each search costs money.
  const shouldFetch = pathname === "/" && search !== null && !upToDate;
  useEffect(() => {
    if (!shouldFetch || !search) return;
    const controller = new AbortController();
    fetchCafes(search, controller.signal).then((data) => {
      if (controller.signal.aborted) return;
      setResult({ search, attempt, ...data });
      // A text search can land anywhere, so the map follows its results.
      if (search.query && data.cafes.length > 0) setCamera({ kind: "points", points: data.cafes });
    });
    return () => controller.abort();
  }, [shouldFetch, search, attempt]);

  const filtering = SCALE_KEYS.some((key) => filters[key] !== undefined);

  const { matching, unrated } = useMemo(() => {
    const matching: ListedCafe[] = [];
    const unrated: ListedCafe[] = [];
    if (!showing || !result) return { matching, unrated };
    for (const cafe of result.cafes) {
      if (openOnly && !cafe.openNow) continue;
      const match = matchFilters(cafe.stats, filters);
      if (match === "no") continue;
      (match === "yes" ? matching : unrated).push({ ...cafe, distance: me && distanceBetween(me, cafe) });
    }
    const origin = me ?? result.search.center;
    const near = (a: ListedCafe, b: ListedCafe) => distanceBetween(origin, a) - distanceBetween(origin, b);
    const score = (c: ListedCafe) => c.stats.rating ?? c.googleRating ?? 0;
    const order = sort === "rating" ? (a: ListedCafe, b: ListedCafe) => score(b) - score(a) || near(a, b) : near;
    return { matching: matching.sort(order), unrated: unrated.sort(order) };
  }, [showing, result, openOnly, filters, me, sort]);

  const pins = useMemo(() => {
    if (savedPins) return savedPins;
    const all: Pin[] = [...matching, ...unrated.map((cafe) => ({ ...cafe, faded: true }))];
    return selected && !all.some((pin) => pin.id === selected.id) ? [...all, selected] : all;
  }, [savedPins, matching, unrated, selected]);

  const setFilters = useCallback((next: Filters) => {
    setFilterState(next);
    const query = new URLSearchParams();
    for (const key of SCALE_KEYS) if (next[key] !== undefined) query.set(key, String(next[key]));
    window.history.replaceState(null, "", query.size ? `/?${query}` : "/");
  }, []);

  /** Called by the cafe panel. Sample cafes move with the search, so prefer the position in the results. */
  const select = useCallback((pin: Pin | null) => {
    const shown = (pin && resultRef.current?.cafes.find((cafe) => cafe.id === pin.id)) ?? pin;
    setSelected(shown);
    if (shown) setCamera({ kind: "point", point: { lat: shown.lat, lng: shown.lng } });
  }, []);

  const showSaved = useCallback((list: Pin[] | null) => {
    setSavedPins(list);
    if (list?.length) setCamera({ kind: "points", points: list });
  }, []);

  return {
    me, search, result, loading: !showing, matching, unrated, pins, camera,
    filters, setFilters, filtering, openOnly, setOpenOnly, sort, setSort,
    activeId: selected?.id ?? hoveredId, setHoveredId, select, showSaved,
    locating, locationProblem,
    locate: () => {
      setLocating(true);
      locate(true);
    },
    refresh: () => setAttempt((n) => n + 1),
    searchText: (query: string, view: { center: LatLng; radius: number }) => {
      router.push("/");
      runSearch({ ...view, rank: "popularity", query, automatic: false, title: `Results for “${query}”` }, false);
    },
    searchHere: (view: { center: LatLng; radius: number }) => {
      router.push("/");
      runSearch({ ...view, rank: "popularity", query: "", automatic: false, title: "Cafés in this area" }, false);
    },
    searchNearMe: () => {
      router.push("/");
      if (me) searchAround(me, "Cafés near you", false);
      else searchApproximately();
    },
    openCafe: (id: string) => router.push(`/cafe/${encodeURIComponent(id)}`),
    setSaved: (id: string, saved: boolean) =>
      setResult((r) => r && { ...r, cafes: r.cafes.map((c) => (c.id === id ? { ...c, saved } : c)) }),
  };
}

type MapState = ReturnType<typeof useMapState>;
const Context = createContext<MapState | null>(null);

export function MapStateProvider({ approximate, children }: { approximate: ApproximateLocation | null; children: React.ReactNode }) {
  return <Context value={useMapState(approximate)}>{children}</Context>;
}

export function useCafeMap(): MapState {
  const value = useContext(Context);
  if (!value) throw new Error("useCafeMap needs a MapStateProvider above it");
  return value;
}
