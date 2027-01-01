import type { LatLng } from "@/lib/geo";

export type Place = LatLng & {
  id: string;
  name: string;
  address: string;
  openNow: boolean | null;
  mapsUrl: string | null;
  googleRating: number | null;
  googleRatingCount: number | null;
};

/** What the cafe panel shows on top of the basics. */
export type PlaceDetails = Place & {
  hours: string[];
  phone: string | null;
  website: string | null;
  photo: { url: string; credit: string | null; creditUrl: string | null } | null;
};

export interface PlacesProvider {
  /** "distance" suits a search around a person, "popularity" suits a search over a stretch of map. */
  nearby(center: LatLng, radius: number, rank: "distance" | "popularity"): Promise<Place[]>;
  search(query: string, center: LatLng, radius: number): Promise<Place[]>;
  basics(placeId: string): Promise<Place | null>;
  details(placeId: string): Promise<PlaceDetails | null>;
}

export class PlacesError extends Error {}
