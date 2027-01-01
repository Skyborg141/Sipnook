import { DEFAULT_CENTER, distanceBetween, movedBy, type LatLng } from "@/lib/geo";
import { SAMPLE_CAFES, type SampleCafe } from "./sample-data";
import type { Place, PlacesProvider } from "./types";

const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function hourInDhaka(now: Date): number {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(now));
}

const clock = (hour: number) => `${hour % 12 || 12} ${hour % 24 < 12 ? "am" : "pm"}`;

/** Sample cafes are laid out around whoever is searching, so there is something to see anywhere. */
function toPlace(cafe: SampleCafe, around: LatLng = DEFAULT_CENTER): Place {
  const hour = hourInDhaka(new Date());
  return {
    id: cafe.id,
    name: cafe.name,
    address: cafe.address,
    ...movedBy(around, cafe.east, cafe.north),
    openNow: hour >= cafe.opens && hour < cafe.closes,
    mapsUrl: null,
    googleRating: null,
    googleRatingCount: null,
  };
}

const find = (placeId: string) => SAMPLE_CAFES.find((c) => c.id === placeId);

export const sampleProvider: PlacesProvider = {
  async nearby(center, radius) {
    return SAMPLE_CAFES.map((c) => toPlace(c, center)).filter((p) => distanceBetween(center, p) <= radius);
  },
  async search(query, center) {
    const text = query.toLowerCase();
    return SAMPLE_CAFES.filter((c) => c.name.toLowerCase().includes(text)).map((c) => toPlace(c, center));
  },
  async basics(placeId) {
    const cafe = find(placeId);
    return cafe ? toPlace(cafe) : null;
  },
  async details(placeId) {
    const cafe = find(placeId);
    if (!cafe) return null;
    return {
      ...toPlace(cafe),
      hours: DAYS.map((day) => `${day}: ${clock(cafe.opens)} to ${clock(cafe.closes)}`),
      phone: null,
      website: null,
      photo: null,
    };
  },
};
