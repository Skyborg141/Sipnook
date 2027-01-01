import "server-only";
import { googleProvider } from "./google";
import { sampleProvider } from "./sample";

export const usingSampleCafes = !process.env.GOOGLE_PLACES_API_KEY;
export const places = usingSampleCafes ? sampleProvider : googleProvider;
export { PlacesError, type Place, type PlaceDetails } from "./types";
