import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Icon } from "@/components/icons";
import { SelectOnMap } from "@/components/map-sync";
import { GoogleRating, OpenStatus, Rating, Readings, Star } from "@/components/readings";
import { ReviewForm } from "@/components/review-form";
import { SaveButton } from "@/components/save-button";
import { getUser } from "@/lib/auth";
import { getReviews, getStatsFor, isSaved } from "@/lib/cafes";
import { places, usingSampleCafes } from "@/lib/places";
import { SCALE_KEYS, SCALES } from "@/lib/scales";

// Shared by the metadata and the page, so Google is only asked once.
const getPlace = cache((placeId: string) => places.details(placeId));

type Props = PageProps<"/cafe/[placeId]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = await getPlace(decodeURIComponent((await params).placeId));
  return { title: place?.name ?? "Café not found" };
}

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

export default async function CafePage({ params }: Props) {
  const placeId = decodeURIComponent((await params).placeId);
  const place = await getPlace(placeId);
  if (!place) notFound();

  const user = await getUser();
  const [stats, reviews, saved] = await Promise.all([
    getStatsFor(placeId),
    getReviews(placeId),
    user ? isSaved(user.id, placeId) : false,
  ]);
  const mine = reviews.find((r) => r.userId === user?.id) ?? null;
  const directions = new URLSearchParams({
    api: "1",
    destination: `${place.lat},${place.lng}`,
    destination_place_id: placeId,
  });

  return (
    <article className="detail">
      <SelectOnMap id={place.id} name={place.name} lat={place.lat} lng={place.lng} />
      {place.photo && (
        <figure className="photo">
          {/* Google's photo links expire, so they can't go through Next's image cache. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={place.photo.url} alt="" />
          {place.photo.credit && (
            <figcaption>
              Photo by{" "}
              {place.photo.creditUrl ? <a href={place.photo.creditUrl} target="_blank" rel="noreferrer">{place.photo.credit}</a> : place.photo.credit}
            </figcaption>
          )}
        </figure>
      )}

      <header className="panel-pad detail-head">
        <h2>{place.name}</h2>
        <p className="facts">
          <GoogleRating place={place} />
          <Rating stats={stats} />
        </p>
        <p className="facts">
          <OpenStatus openNow={place.openNow} />
          {place.address && <span>{place.address}</span>}
        </p>
        <div className="detail-actions">
          {!usingSampleCafes && (
            <a className="button primary" href={`https://www.google.com/maps/dir/?${directions}`} target="_blank" rel="noreferrer">
              <Icon name="directions" size={20} /> Directions
            </a>
          )}
          <SaveButton placeId={placeId} name={place.name} saved={saved} signedIn={user !== null} withLabel />
          {place.website && <a className="button" href={place.website} target="_blank" rel="noreferrer">Website</a>}
          {place.phone && <a className="button" href={`tel:${place.phone.replace(/[^\d+]/g, "")}`}>Call</a>}
        </div>
      </header>
      {usingSampleCafes && <p className="notice">This is an invented sample café with made-up reviews.</p>}

      <Readings stats={stats} large />

      {place.hours.length > 0 && (
        <details className="panel-pad hours">
          <summary>Opening hours</summary>
          <ul>{place.hours.map((line) => <li key={line}>{line}</li>)}</ul>
        </details>
      )}

      <section className="panel-pad" aria-labelledby="reviews-title">
        <h3 id="reviews-title">Reviews</h3>
        {reviews.length === 0 && <p className="muted">No reviews yet. Three answers on a scale switch it on for everyone.</p>}
        <ul className="reviews">
          {reviews.map((r) => (
            <li key={r.id}>
              <p className="facts">
                <strong>{r.author}</strong>
                <span className="review-stars" role="img" aria-label={`${r.rating} out of 5`}>
                  {Array.from({ length: r.rating }, (_, i) => <Star key={i} />)}
                </span>
                <time className="muted" dateTime={r.updatedAt.toISOString()}>{date.format(r.updatedAt)}</time>
              </p>
              {r.body && <p className="review-body">{r.body}</p>}
              <ul className="facts review-levels">
                {SCALE_KEYS.map((key) => {
                  const level = r[key];
                  return level === null ? null : (
                    <li key={key}><span className="muted">{SCALES[key].label}</span> {SCALES[key].levels[level - 1]}</li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel-pad">
        {user ? (
          <ReviewForm key={mine ? "edit" : "new"} placeId={placeId} mine={mine} />
        ) : (
          <div className="empty">
            <h3>Been here?</h3>
            <p>Tell people about the Wi-Fi, outlets, noise and seating.</p>
            <Link className="button" href={`/sign-in?next=${encodeURIComponent(`/cafe/${encodeURIComponent(placeId)}`)}`}>
              Sign in to review
            </Link>
          </div>
        )}
      </section>

      {!usingSampleCafes && (
        <p className="panel-pad google-credit">
          <span translate="no">Google Maps</span>
          {place.mapsUrl && <a href={place.mapsUrl} target="_blank" rel="noreferrer">See this café on Google Maps</a>}
        </p>
      )}
    </article>
  );
}
