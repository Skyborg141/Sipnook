"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import { deleteReview, saveReview, type ActionResult } from "@/app/actions";
import type { Review } from "@/lib/cafes";
import { SCALE_KEYS, SCALES } from "@/lib/scales";
import { useCafeMap } from "./map-state";
import { Star } from "./readings";

const RATING_WORDS = ["Poor", "Fair", "Good", "Very good", "Excellent"];

export function ReviewForm({ placeId, mine }: { placeId: string; mine: Review | null }) {
  const { refresh } = useCafeMap();
  const [state, submit, saving] = useActionState(async (previous: ActionResult | null, form: FormData) => {
    const result = await saveReview(placeId, previous, form);
    if (result.ok) refresh();
    return result;
  }, null);
  const [deleting, startDelete] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [rating, setRating] = useState(mine?.rating ?? 0);

  return (
    <form
      className="review-form"
      // Submitting by hand, because React resets a form after its action and would undo the edits on screen.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setConfirming(false);
        startTransition(() => submit(data));
      }}
    >
      <h3>{mine ? "Your review" : "Review this café"}</h3>

      <fieldset className="rate">
        <legend>Overall</legend>
        <div className="stars">
          {RATING_WORDS.map((word, i) => (
            <label key={word} data-lit={i < rating || undefined} title={word}>
              <input
                type="radio"
                name="rating"
                value={i + 1}
                checked={rating === i + 1}
                onChange={() => setRating(i + 1)}
                aria-label={`${i + 1} out of 5, ${word}`}
                required
              />
              <Star />
            </label>
          ))}
          <span className="muted" aria-hidden="true">{rating ? RATING_WORDS[rating - 1] : "Pick a rating"}</span>
        </div>
      </fieldset>

      {SCALE_KEYS.map((key) => (
        <label key={key} className="field">
          {SCALES[key].label}
          <select name={key} defaultValue={mine?.[key] ?? ""}>
            <option value="">Didn&apos;t notice</option>
            {SCALES[key].levels.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
          </select>
        </label>
      ))}

      <label className="field field-wide">
        What should people know?
        <textarea name="body" rows={4} maxLength={1000} defaultValue={mine?.body} />
      </label>

      <div className="form-actions">
        <button className="button primary" disabled={saving || deleting}>
          {saving ? "Posting" : mine ? "Update review" : "Post review"}
        </button>
        {mine && !confirming && (
          <button type="button" className="button" onClick={() => setConfirming(true)}>Delete review</button>
        )}
        {mine && confirming && (
          <>
            <button
              type="button"
              className="button danger"
              disabled={deleting}
              onClick={() =>
                startDelete(async () => {
                  const result = await deleteReview(placeId).catch(() => null);
                  if (result?.ok) refresh();
                  else setDeleteError(result?.error ?? "Not deleted. Try again.");
                })
              }
            >
              {deleting ? "Deleting" : "Delete for good"}
            </button>
            <button type="button" className="button" onClick={() => setConfirming(false)}>Keep it</button>
          </>
        )}
        <span role="status">{state?.ok && !saving && mine ? "Review posted." : ""}</span>
      </div>
      {state && !state.ok && <p className="error" role="alert">{state.error}</p>}
      {deleteError && <p className="error" role="alert">{deleteError}</p>}
    </form>
  );
}
