"use client";

import Link from "next/link";
import { formatDistance } from "@/lib/geo";
import { useCafeMap, type ListedCafe, type Sort } from "./map-state";
import { GoogleRating, OpenStatus, Rating, Readings } from "./readings";
import { SaveButton } from "./save-button";

export function Results({ signedIn, sampleMode }: { signedIn: boolean; sampleMode: boolean }) {
  const map = useCafeMap();
  const { search, result, loading, matching, unrated, filtering, openOnly } = map;

  if (!search) {
    return (
      <div className="panel-pad">
        <h2>Finding your location</h2>
        <p className="muted">Allow location when your browser asks, and cafés around you will show up here.</p>
      </div>
    );
  }

  const error = loading ? null : result?.error;
  const empty = !loading && !error && matching.length + unrated.length === 0;

  return (
    <>
      <div className="panel-pad results-head">
        <div>
          <h2 aria-live="polite">{search.title}</h2>
          <p className="muted">{loading ? "Searching" : count(matching.length, filtering ? "match" : "café")}</p>
        </div>
        <label>
          <span className="visually-hidden">Sort by</span>
          <select value={map.sort} onChange={(e) => map.setSort(e.target.value as Sort)}>
            <option value="distance">Nearest</option>
            <option value="rating">Best rated</option>
          </select>
        </label>
      </div>

      {map.locationProblem && !map.me && (
        <div className="notice">
          <p>{map.locationProblem}</p>
          <button type="button" className="text-button" onClick={map.locate} disabled={map.locating}>Try again</button>
        </div>
      )}
      {sampleMode && <p className="notice">These are invented sample cafés. Add Google API keys to see real ones.</p>}

      {error && (
        <div className="panel-pad empty">
          <p role="alert">{error}</p>
          <button type="button" className="button" onClick={map.refresh}>Try again</button>
        </div>
      )}
      {empty && (
        <div className="panel-pad empty">
          <p>
            {result?.cafes.length === 0
              ? "No cafés found here. Move the map or search for another area."
              : openOnly && !filtering
                ? "Nothing here is open right now."
                : "No café here matches every filter."}
          </p>
          {result && result.cafes.length > 0 && (
            <button
              type="button"
              className="button"
              onClick={() => {
                map.setFilters({});
                map.setOpenOnly(false);
              }}
            >
              Show all cafés
            </button>
          )}
        </div>
      )}

      <CafeList cafes={matching} signedIn={signedIn} />
      {unrated.length > 0 && (
        <>
          <div className="panel-pad unrated-head">
            <h3>Might match</h3>
            <p className="muted">{count(unrated.length, "café")} without enough reviews to tell.</p>
          </div>
          <CafeList cafes={unrated} signedIn={signedIn} />
        </>
      )}
      {!sampleMode && !loading && matching.length + unrated.length > 0 && (
        <p className="panel-pad google-credit" translate="no">Google Maps</p>
      )}
    </>
  );
}

function count(n: number, noun: "café" | "match") {
  return `${n} ${n === 1 ? noun : noun === "match" ? "matches" : "cafés"}`;
}

function CafeList({ cafes, signedIn }: { cafes: ListedCafe[]; signedIn: boolean }) {
  const { activeId, setHoveredId } = useCafeMap();
  return (
    <ul className="cafe-list">
      {cafes.map((cafe) => (
        <li
          key={cafe.id}
          className="cafe"
          data-active={cafe.id === activeId || undefined}
          onMouseEnter={() => setHoveredId(cafe.id)}
          onMouseLeave={() => setHoveredId(null)}
        >
          <div className="cafe-top">
            <h3><Link className="cafe-link" href={`/cafe/${encodeURIComponent(cafe.id)}`}>{cafe.name}</Link></h3>
            <SaveButton placeId={cafe.id} name={cafe.name} saved={cafe.saved} signedIn={signedIn} />
          </div>
          <p className="facts">
            <GoogleRating place={cafe} />
            {(cafe.stats.reviews > 0 || cafe.googleRating === null) && <Rating stats={cafe.stats} />}
          </p>
          <p className="facts">
            {cafe.distance !== null && <span>{formatDistance(cafe.distance)} away</span>}
            <OpenStatus openNow={cafe.openNow} />
            {cafe.address && <span className="muted">{cafe.address}</span>}
          </p>
          <Readings stats={cafe.stats} />
        </li>
      ))}
    </ul>
  );
}
