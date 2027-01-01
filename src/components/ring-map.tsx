"use client";

import { DEFAULT_CENTER, distanceBetween, formatDistance, offsetFrom, type LatLng } from "@/lib/geo";
import { MapPin } from "./map-pin";
import { useCafeMap, type Camera } from "./map-state";

/** Stands in for Google Maps while there's no API key: true distances and directions, no streets. */
export function RingMap() {
  const { camera, pins, activeId, openCafe, me } = useCafeMap();
  const { center, radius } = frame(camera);
  const place = (p: LatLng) => {
    const { east, north } = offsetFrom(center, p);
    return { left: `${50 + (east / radius) * 42}%`, top: `${50 - (north / radius) * 42}%` };
  };
  return (
    <div className="ring-map">
      <div className="ring-square">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {[10.5, 21, 42, 84, 168].map((r) => <circle key={r} className="ring" cx="50" cy="50" r={r} />)}
        </svg>
        <span className="ring-label" style={{ top: "29%" }}>{formatDistance(radius / 2)}</span>
        <span className="ring-label" style={{ top: "8%" }}>{formatDistance(radius)}</span>
        {me && <span className="you" style={{ position: "absolute", ...place(me) }} role="img" aria-label="You are here" />}
        {pins.map((pin) => (
          <button key={pin.id} type="button" className="pin-spot" style={place(pin)} onClick={() => openCafe(pin.id)} data-active={pin.id === activeId || undefined}>
            <MapPin pin={pin} active={pin.id === activeId} />
          </button>
        ))}
      </div>
    </div>
  );
}

function frame(camera: Camera): { center: LatLng; radius: number } {
  if (camera.kind === "area") return camera;
  if (camera.kind === "point") return { center: camera.point, radius: 1000 };
  const { points } = camera;
  if (points.length === 0) return { center: DEFAULT_CENTER, radius: 1000 };
  const mean = (pick: (p: LatLng) => number) => points.reduce((sum, p) => sum + pick(p), 0) / points.length;
  const center = { lat: mean((p) => p.lat), lng: mean((p) => p.lng) };
  return { center, radius: Math.max(500, ...points.map((p) => distanceBetween(center, p))) };
}
