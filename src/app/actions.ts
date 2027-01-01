"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { favorite, review } from "@/db/schema";
import { getUser } from "@/lib/auth";
import { ensureCafe } from "@/lib/cafes";

export type ActionResult = { ok: true } | { ok: false; error: string };

const SIGNED_OUT: ActionResult = { ok: false, error: "You're signed out. Sign in, then try again." };
const NO_CAFE: ActionResult = { ok: false, error: "This café can't be found any more." };

const PlaceId = z.string().min(1).max(300);

export async function setSaved(placeId: string, saved: boolean): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return SIGNED_OUT;
  const id = PlaceId.parse(placeId);

  if (saved) {
    if (!(await ensureCafe(id))) return NO_CAFE;
    await db.insert(favorite).values({ userId: user.id, placeId: id }).onConflictDoNothing();
  } else {
    await db.delete(favorite).where(and(eq(favorite.userId, user.id), eq(favorite.placeId, id)));
  }
  revalidatePath("/saved");
  return { ok: true };
}

const level = (max: number) =>
  z.preprocess((v) => (v === "" || v == null ? null : Number(v)), z.number().int().min(1).max(max).nullable());

const ReviewInput = z.object({
  rating: z.coerce.number().int().min(1, "Pick an overall rating.").max(5),
  wifi: level(5),
  outlets: level(3),
  noise: level(5),
  seating: level(5),
  body: z.string().trim().max(1000, "Keep the review under 1,000 characters."),
});

/** One review per person per cafe, so posting again updates the first one. */
export async function saveReview(placeId: string, _previous: ActionResult | null, form: FormData): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return SIGNED_OUT;
  const id = PlaceId.parse(placeId);

  const parsed = ReviewInput.safeParse({
    rating: form.get("rating") ?? 0,
    wifi: form.get("wifi"),
    outlets: form.get("outlets"),
    noise: form.get("noise"),
    seating: form.get("seating"),
    body: form.get("body") ?? "",
  });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  if (!(await ensureCafe(id))) return NO_CAFE;

  await db
    .insert(review)
    .values({ ...parsed.data, placeId: id, userId: user.id })
    .onConflictDoUpdate({
      target: [review.placeId, review.userId],
      set: { ...parsed.data, updatedAt: new Date() },
    });
  revalidatePath("/cafe/[placeId]", "page");
  return { ok: true };
}

export async function deleteReview(placeId: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return SIGNED_OUT;
  await db.delete(review).where(and(eq(review.placeId, PlaceId.parse(placeId)), eq(review.userId, user.id)));
  revalidatePath("/cafe/[placeId]", "page");
  return { ok: true };
}
