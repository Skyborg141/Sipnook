import { afterEach, describe, expect, it, vi } from "vitest";
import { googleProvider } from "@/lib/places/google";
import { PlacesError } from "@/lib/places/types";

const answer = (body: unknown, status = 200) => {
  const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};
afterEach(() => vi.unstubAllGlobals());

const place = {
  id: "abc",
  displayName: { text: "Test Café" },
  location: { latitude: 24.37, longitude: 88.6 },
  currentOpeningHours: { openNow: true },
};

describe("googleProvider", () => {
  it("asks for nearby cafes and reads the answer", async () => {
    const fetch = answer({ places: [place, { id: "no-location" }] });
    const found = await googleProvider.nearby({ lat: 24.37, lng: 88.6 }, 1000, "distance");
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ id: "abc", name: "Test Café", openNow: true, googleRating: null });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe("https://places.googleapis.com/v1/places:searchNearby");
    expect((init.headers as Record<string, string>)["X-Goog-FieldMask"]).toContain("places.displayName");
  });
  it("copes with an area that has no cafes", async () => {
    answer({});
    expect(await googleProvider.nearby({ lat: 0, lng: 0 }, 500, "popularity")).toEqual([]);
  });
  it("searches by text and leaves out places that aren't cafes", async () => {
    const fetch = answer({ places: [{ ...place, types: ["cafe"] }, { ...place, id: "bank", types: ["bank"] }] });
    const found = await googleProvider.search("Dhanmondi", { lat: 23.7, lng: 90.4 }, 2000);
    expect(found.map((p) => p.id)).toEqual(["abc"]);
    expect(JSON.parse(String(fetch.mock.calls[0][1].body)).textQuery).toBe("cafe Dhanmondi");
  });
  it("still shows a cafe when its photo can't be loaded", async () => {
    let calls = 0;
    vi.stubGlobal("fetch", async () =>
      calls++ === 0
        ? new Response(JSON.stringify({ ...place, photos: [{ name: "places/abc/photos/1" }] }))
        : new Response("", { status: 500 }),
    );
    expect(await googleProvider.details("abc")).toMatchObject({ name: "Test Café", photo: null });
  });
  it("returns null for a place that is gone", async () => {
    answer({}, 404);
    expect(await googleProvider.details("gone")).toBeNull();
  });
  it("raises an error when the key is refused", async () => {
    answer({ error: { message: "API key not valid" } }, 403);
    await expect(googleProvider.details("abc")).rejects.toBeInstanceOf(PlacesError);
  });
});
