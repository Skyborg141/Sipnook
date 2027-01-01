"use client";

import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { DEFAULT_CENTER, DEFAULT_RADIUS, type LatLng } from "@/lib/geo";
import { FilterChips } from "./filter-chips";
import { GoogleMap } from "./google-map";
import { Icon } from "./icons";
import { MapStateProvider, useCafeMap, type ApproximateLocation } from "./map-state";
import { RingMap } from "./ring-map";
import { SearchBox } from "./search-box";

export type View = { center: LatLng; radius: number };
type Props = { userName: string | null; sampleMode: boolean; approximate: ApproximateLocation | null; children: React.ReactNode };

export function MapApp({ approximate, ...props }: Props) {
  return (
    <MapStateProvider approximate={approximate}>
      <Shell {...props} />
    </MapStateProvider>
  );
}

const SNAPS = ["peek", "half", "full"] as const;
type Snap = (typeof SNAPS)[number];

function Shell({ userName, sampleMode, children }: Omit<Props, "approximate">) {
  const pathname = usePathname();
  const map = useCafeMap();
  const [collapsed, setCollapsed] = useState(false);
  const [snap, setSnap] = useState<Snap>("half");
  const viewRef = useRef<View>({ center: map.search?.center ?? DEFAULT_CENTER, radius: map.search?.radius ?? DEFAULT_RADIUS });

  // Opening a cafe or going back should never leave the panel hidden.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setCollapsed(false);
    if (snap === "peek") setSnap("half");
  }

  return (
    <div className="app" data-collapsed={collapsed || undefined} data-snap={snap}>
      <h1 className="visually-hidden">Sipnook</h1>

      <SearchBox userName={userName} onSearch={(query) => map.searchText(query, viewRef.current)} />

      <main className="panel" id="panel">
        <SheetHandle snap={snap} onSnap={setSnap} />
        <div className="panel-scroll" key={pathname}>{children}</div>
      </main>
      <button
        type="button"
        className="collapse"
        aria-expanded={!collapsed}
        aria-controls="panel"
        aria-label={collapsed ? "Show side panel" : "Hide side panel"}
        onClick={() => setCollapsed(!collapsed)}
      >
        <Icon name="back" size={18} />
      </button>

      <div className="map">
        {sampleMode ? <RingMap /> : <GoogleMap viewRef={viewRef} />}
        {pathname === "/" && <FilterChips />}
        <button
          type="button"
          className="map-button locate"
          onClick={map.locate}
          disabled={map.locating}
          data-found={map.me !== null || undefined}
          aria-label={map.locating ? "Finding your location" : "Show cafés near me"}
          title="Show cafés near me"
        >
          <Icon name="locate" />
        </button>
      </div>
    </div>
  );
}

/** The grip on phones: drag it, or tap to step through the three heights. */
function SheetHandle({ snap, onSnap }: { snap: Snap; onSnap: (snap: Snap) => void }) {
  const start = useRef<{ y: number; moved: boolean } | null>(null);
  const step = (by: number) => onSnap(SNAPS[Math.min(2, Math.max(0, SNAPS.indexOf(snap) + by))]);
  return (
    <button
      type="button"
      className="sheet-handle"
      aria-label={snap === "full" ? "Shrink panel" : "Expand panel"}
      onPointerDown={(e) => {
        start.current = { y: e.clientY, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current && Math.abs(e.clientY - start.current.y) > 8) start.current.moved = true;
      }}
      onPointerUp={(e) => {
        if (!start.current?.moved) return;
        const distance = start.current.y - e.clientY;
        step(Math.sign(distance) * (Math.abs(distance) > window.innerHeight * 0.4 ? 2 : 1));
      }}
      onPointerCancel={() => (start.current = null)}
      onClick={() => {
        if (start.current?.moved) start.current = null;
        else onSnap(snap === "peek" ? "half" : snap === "half" ? "full" : "peek");
      }}
    />
  );
}
