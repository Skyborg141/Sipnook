import { PlacesError, type Place, type PlaceDetails, type PlacesProvider } from "./types";

const BASE = "https://places.googleapis.com/v1";
const CAFE_TYPES = ["cafe", "coffee_shop"];

// rating, userRatingCount and currentOpeningHours put a request in Google's Enterprise price tier.
// Remove those three to drop to the cheaper Pro tier.
const BASIC_FIELDS = [
  "id",
  "displayName",
  "shortFormattedAddress",
  "location",
  "googleMapsUri",
  "rating",
  "userRatingCount",
  "currentOpeningHours.openNow",
];
const DETAIL_FIELDS = [
  ...BASIC_FIELDS,
  "currentOpeningHours.weekdayDescriptions",
  "nationalPhoneNumber",
  "websiteUri",
  "photos",
];

type GooglePhoto = { name: string; authorAttributions?: { displayName?: string; uri?: string }[] };
type GooglePlace = {
  id: string;
  types?: string[];
  displayName?: { text?: string };
  shortFormattedAddress?: string;
  location?: { latitude: number; longitude: number };
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
  currentOpeningHours?: { openNow?: boolean; weekdayDescriptions?: string[] };
  nationalPhoneNumber?: string;
  websiteUri?: string;
  photos?: GooglePhoto[];
};

function toPlace(p: GooglePlace): Place | null {
  if (!p.location) return null;
  return {
    id: p.id,
    name: p.displayName?.text ?? "Unnamed café",
    address: p.shortFormattedAddress ?? "",
    lat: p.location.latitude,
    lng: p.location.longitude,
    openNow: p.currentOpeningHours?.openNow ?? null,
    mapsUrl: p.googleMapsUri ?? null,
    googleRating: p.rating ?? null,
    googleRatingCount: p.userRatingCount ?? null,
  };
}

async function call(path: string, fieldMask: string | null, body?: unknown): Promise<Response> {
  try {
    return await fetch(`${BASE}${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY ?? "",
        ...(fieldMask && { "X-Goog-FieldMask": fieldMask }),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store", // Google's terms don't allow caching this content.
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    throw new PlacesError("Google Places could not be reached", { cause: error });
  }
}

async function fail(response: Response): Promise<never> {
  const detail = await response.text().catch(() => "");
  throw new PlacesError(`Google Places answered ${response.status}: ${detail.slice(0, 500)}`);
}

async function list(path: string, body: unknown): Promise<GooglePlace[]> {
  const fields = ["types", ...BASIC_FIELDS].map((f) => `places.${f}`).join(",");
  const response = await call(path, fields, body);
  if (!response.ok) await fail(response);
  return ((await response.json()) as { places?: GooglePlace[] }).places ?? [];
}

async function one(placeId: string, fields: string[]): Promise<GooglePlace | null> {
  if (placeId.startsWith("sample-")) return null;
  const response = await call(`/places/${encodeURIComponent(placeId)}`, fields.join(","));
  // Google answers 400 for a malformed ID and 404 for one it has retired.
  if (response.status === 404) return null;
  if (response.status === 400 && /place id/i.test(await response.clone().text())) return null;
  if (!response.ok) await fail(response);
  return (await response.json()) as GooglePlace;
}

/** A cafe is still worth showing without its picture, so any failure here means "no photo". */
async function firstPhoto(photos: GooglePhoto[] | undefined): Promise<PlaceDetails["photo"]> {
  const photo = photos?.[0];
  if (!photo) return null;
  try {
    const response = await call(`/${photo.name}/media?maxWidthPx=900&skipHttpRedirect=true`, null);
    if (!response.ok) return null;
    const { photoUri } = (await response.json()) as { photoUri?: string };
    const author = photo.authorAttributions?.[0];
    return photoUri ? { url: photoUri, credit: author?.displayName ?? null, creditUrl: author?.uri ?? null } : null;
  } catch {
    return null;
  }
}

const circle = (center: { lat: number; lng: number }, radius: number) => ({
  circle: { center: { latitude: center.lat, longitude: center.lng }, radius },
});

export const googleProvider: PlacesProvider = {
  async nearby(center, radius, rank) {
    const found = await list("/places:searchNearby", {
      includedTypes: CAFE_TYPES,
      maxResultCount: 20, // Google's limit per request.
      rankPreference: rank === "distance" ? "DISTANCE" : "POPULARITY",
      locationRestriction: circle(center, radius),
    });
    return found.map(toPlace).filter((p) => p !== null);
  },

  async search(query, center, radius) {
    // "cafe" in the text makes an area name such as "Dhanmondi" return cafes there.
    const found = await list("/places:searchText", {
      textQuery: `cafe ${query}`,
      pageSize: 20,
      locationBias: circle(center, radius),
    });
    return found
      .filter((p) => p.types?.some((type) => CAFE_TYPES.includes(type)))
      .map(toPlace)
      .filter((p) => p !== null);
  },

  async basics(placeId) {
    const found = await one(placeId, BASIC_FIELDS);
    return found && toPlace(found);
  },

  async details(placeId) {
    const found = await one(placeId, DETAIL_FIELDS);
    const place = found && toPlace(found);
    if (!found || !place) return null;
    return {
      ...place,
      hours: found.currentOpeningHours?.weekdayDescriptions ?? [],
      phone: found.nationalPhoneNumber ?? null,
      website: found.websiteUri ?? null,
      photo: await firstPhoto(found.photos),
    };
  },
};
