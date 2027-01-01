import "server-only";
import { and, avg, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { cafe, favorite, review, user } from "@/db/schema";
import { places } from "@/lib/places";
import { EMPTY_STATS, type Stats } from "@/lib/scales";

export async function getStats(placeIds: string[]): Promise<Map<string, Stats>> {
  if (placeIds.length === 0) return new Map();
  const mean = (column: Parameters<typeof avg>[0]) => avg(column).mapWith(Number);
  const rows = await db
    .select({
      placeId: review.placeId,
      reviews: count(),
      rating: mean(review.rating),
      wifi: mean(review.wifi),
      wifiAnswers: count(review.wifi),
      outlets: mean(review.outlets),
      outletsAnswers: count(review.outlets),
      noise: mean(review.noise),
      noiseAnswers: count(review.noise),
      seating: mean(review.seating),
      seatingAnswers: count(review.seating),
    })
    .from(review)
    .where(inArray(review.placeId, placeIds))
    .groupBy(review.placeId);

  return new Map(
    rows.map((row) => [
      row.placeId,
      {
        rating: row.rating,
        reviews: row.reviews,
        wifi: { average: row.wifi, answers: row.wifiAnswers },
        outlets: { average: row.outlets, answers: row.outletsAnswers },
        noise: { average: row.noise, answers: row.noiseAnswers },
        seating: { average: row.seating, answers: row.seatingAnswers },
      },
    ]),
  );
}

export async function getStatsFor(placeId: string): Promise<Stats> {
  return (await getStats([placeId])).get(placeId) ?? EMPTY_STATS;
}

/** Saved place IDs, most recent first. */
export async function getSavedIds(userId: string): Promise<string[]> {
  const rows = await db
    .select({ placeId: favorite.placeId })
    .from(favorite)
    .where(eq(favorite.userId, userId))
    .orderBy(desc(favorite.createdAt));
  return rows.map((row) => row.placeId);
}

export async function isSaved(userId: string, placeId: string): Promise<boolean> {
  const rows = await db
    .select({ placeId: favorite.placeId })
    .from(favorite)
    .where(and(eq(favorite.userId, userId), eq(favorite.placeId, placeId)));
  return rows.length > 0;
}

export async function getReviews(placeId: string) {
  return db
    .select({
      id: review.id,
      userId: review.userId,
      author: user.name,
      rating: review.rating,
      wifi: review.wifi,
      outlets: review.outlets,
      noise: review.noise,
      seating: review.seating,
      body: review.body,
      updatedAt: review.updatedAt,
    })
    .from(review)
    .innerJoin(user, eq(user.id, review.userId))
    .where(eq(review.placeId, placeId))
    .orderBy(desc(review.updatedAt))
    .limit(100);
}
export type Review = Awaited<ReturnType<typeof getReviews>>[number];

/** Adds the cafe if it's new, after checking that the place ID is real. */
export async function ensureCafe(placeId: string): Promise<boolean> {
  const known = await db.select({ placeId: cafe.placeId }).from(cafe).where(eq(cafe.placeId, placeId));
  if (known.length > 0) return true;
  if (!(await places.basics(placeId))) return false;
  await db.insert(cafe).values({ placeId }).onConflictDoNothing();
  return true;
}
