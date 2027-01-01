import { z } from "zod";
import { getUser } from "@/lib/auth";
import { getSavedIds, getStats } from "@/lib/cafes";
import { MAX_RADIUS } from "@/lib/geo";
import { places, PlacesError, type Place } from "@/lib/places";
import { allowRequest } from "@/lib/rate-limit";
import { EMPTY_STATS, type Stats } from "@/lib/scales";

export type NearbyCafe = Place & { stats: Stats; saved: boolean };

const Search = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radius: z.number().min(100).max(MAX_RADIUS),
  rank: z.enum(["distance", "popularity"]),
  query: z.string().trim().max(120).default(""),
});

const problem = (status: number, error: string) => Response.json({ error }, { status });

// POST keeps people's coordinates out of URLs and server logs.
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allowRequest(ip, 30)) return problem(429, "Too many searches. Wait a minute, then try again.");

  const parsed = Search.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return problem(400, "That search isn't valid.");
  const { lat, lng, radius, rank, query } = parsed.data;
  const center = { lat, lng };

  try {
    const found = query ? await places.search(query, center, radius) : await places.nearby(center, radius, rank);
    const user = await getUser();
    const [stats, savedIds] = await Promise.all([
      getStats(found.map((p) => p.id)),
      user ? getSavedIds(user.id) : [],
    ]);
    const saved = new Set(savedIds);
    const cafes: NearbyCafe[] = found.map((p) => ({
      ...p,
      stats: stats.get(p.id) ?? EMPTY_STATS,
      saved: saved.has(p.id),
    }));
    return Response.json({ cafes });
  } catch (error) {
    console.error(error);
    if (error instanceof PlacesError) {
      return problem(502, "Google Places didn't return results. Check the API key and billing, then try again.");
    }
    return problem(500, "Cafés couldn't be loaded. Check that the database is running, then try again.");
  }
}
