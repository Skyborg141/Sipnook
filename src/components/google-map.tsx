"use client";

import { AdvancedMarker, APIProvider, ControlPosition, Map, useMap } from "@vis.gl/react-google-maps";
import { useEffect, useRef, useState, type RefObject } from "react";
import { DEFAULT_CENTER, distanceBetween, MAX_RADIUS, movedBy } from "@/lib/geo";
import type { View } from "./map-app";
import { MapPin } from "./map-pin";
import { useCafeMap } from "./map-state";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || "DEMO_MAP_ID";

/** `viewRef` is kept up to date with what the map shows, so a text search can favour that area. */
export function GoogleMap({ viewRef }: { viewRef: RefObject<View> }) {
  const [failed, setFailed] = useState(false);
  if (!KEY || failed) {
    return (
      <p className="map-message">
        {failed
          ? "Google Maps didn't load. Check the browser key and its allowed websites."
          : "Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and rebuild the app to show the map."}
      </p>
    );
  }
  return (
    <APIProvider apiKey={KEY} onError={() => setFailed(true)}>
      <LiveMap viewRef={viewRef} />
    </APIProvider>
  );
}

function LiveMap({ viewRef }: { viewRef: RefObject<View> }) {
  const { camera, pins, activeId, me, openCafe, searchHere } = useCafeMap();
  const map = useMap();
  const [start] = useState(() =>
    camera.kind === "area" ? camera.center : camera.kind === "point" ? camera.point : (camera.points[0] ?? DEFAULT_CENTER),
  );
  const [moved, setMoved] = useState(false);
  // Where the app last put the map. null while it is still moving there.
  const home = useRef<{ center: google.maps.LatLngLiteral; zoom: number } | null>(null);

  useEffect(() => {
    if (!map) return;
    home.current = null;
    if (camera.kind === "point") {
      map.panTo(camera.point);
      if ((map.getZoom() ?? 0) < 15) map.setZoom(16);
      return;
    }
    const bounds = new google.maps.LatLngBounds();
    if (camera.kind === "area") {
      bounds.extend(movedBy(camera.center, camera.radius, camera.radius));
      bounds.extend(movedBy(camera.center, -camera.radius, -camera.radius));
      map.fitBounds(bounds, 0);
    } else {
      for (const { lat, lng } of camera.points) bounds.extend({ lat, lng });
      // A single point would otherwise zoom in as far as the map goes.
      if (camera.points.length === 1) {
        bounds.extend(movedBy(camera.points[0], 400, 400));
        bounds.extend(movedBy(camera.points[0], -400, -400));
      }
      map.fitBounds(bounds, { top: 90, right: 60, bottom: 40, left: 60 });
    }
  }, [map, camera]);

  return (
    <>
      <Map
        mapId={MAP_ID}
        defaultCenter={start}
        defaultZoom={14}
        gestureHandling="greedy"
        clickableIcons={false}
        disableDefaultUI
        zoomControl
        zoomControlOptions={{ position: ControlPosition.RIGHT_BOTTOM }}
        onIdle={({ map }) => {
          const center = map.getCenter()?.toJSON();
          const bounds = map.getBounds()?.toJSON();
          const zoom = map.getZoom() ?? 14;
          if (!center || !bounds) return;
          const height = distanceBetween({ lat: bounds.north, lng: center.lng }, { lat: bounds.south, lng: center.lng });
          const width = distanceBetween({ lat: center.lat, lng: bounds.west }, { lat: center.lat, lng: bounds.east });
          const radius = Math.round(Math.min(MAX_RADIUS, Math.max(200, Math.min(height, width) / 2)));
          viewRef.current = { center, radius };
          if (!home.current) {
            home.current = { center, zoom };
            setMoved(false);
          } else {
            setMoved(distanceBetween(center, home.current.center) > radius * 0.4 || Math.abs(zoom - home.current.zoom) >= 1);
          }
        }}
      >
        {me && (
          <AdvancedMarker position={me} title="You are here" zIndex={1}>
            <span className="you" />
          </AdvancedMarker>
        )}
        {pins.map((pin) => (
          <AdvancedMarker
            key={pin.id}
            position={{ lat: pin.lat, lng: pin.lng }}
            title={pin.name}
            zIndex={pin.id === activeId ? 100 : pin.faded ? 2 : 3}
            onClick={() => openCafe(pin.id)}
          >
            <MapPin pin={pin} active={pin.id === activeId} />
          </AdvancedMarker>
        ))}
      </Map>
      {moved && (
        <button
          type="button"
          className="chip search-here"
          onClick={() => {
            const center = map?.getCenter()?.toJSON();
            if (center) home.current = { center, zoom: map?.getZoom() ?? 14 };
            setMoved(false);
            searchHere(viewRef.current);
          }}
        >
          Search this area
        </button>
      )}
    </>
  );
}
