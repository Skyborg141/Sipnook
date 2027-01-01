import { headers } from "next/headers";
import { Suspense } from "react";
import { MapApp } from "@/components/map-app";
import type { ApproximateLocation } from "@/components/map-state";
import { getUser } from "@/lib/auth";
import { usingSampleCafes } from "@/lib/places";

/** Vercel works this out from the visitor's network address. It is city-level at best, and absent elsewhere. */
async function approximateLocation(): Promise<ApproximateLocation | null> {
  const h = await headers();
  const lat = parseFloat(h.get("x-vercel-ip-latitude") ?? "");
  const lng = parseFloat(h.get("x-vercel-ip-longitude") ?? "");
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const city = h.get("x-vercel-ip-city");
  try {
    return { lat, lng, city: city && decodeURIComponent(city) };
  } catch {
    return { lat, lng, city: null };
  }
}

// The map lives here, so it stays put while the panel moves between results, a cafe and saved cafes.
export default async function MapLayout({ children }: LayoutProps<"/">) {
  const [user, approximate] = await Promise.all([getUser(), approximateLocation()]);
  return (
    <Suspense>
      <MapApp userName={user?.name ?? null} sampleMode={usingSampleCafes} approximate={approximate}>
        {children}
      </MapApp>
    </Suspense>
  );
}
