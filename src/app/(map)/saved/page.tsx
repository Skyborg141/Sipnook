import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SavedOnMap } from "@/components/map-sync";
import { GoogleRating, OpenStatus, Rating, Readings } from "@/components/readings";
import { SaveButton } from "@/components/save-button";
import { getUser } from "@/lib/auth";
import { getSavedIds, getStats } from "@/lib/cafes";
import { places, usingSampleCafes } from "@/lib/places";
import { EMPTY_STATS } from "@/lib/scales";

export const metadata: Metadata = { title: "Saved cafés" };

// Names can't be stored under Google's terms, so each saved cafe costs one lookup per visit.
const MAX_SHOWN = 30;

export default async function SavedPage() {
  const user = await getUser();
  if (!user) redirect("/sign-in?next=/saved");

  const ids = await getSavedIds(user.id);
  const [found, stats] = await Promise.all([
    Promise.all(ids.slice(0, MAX_SHOWN).map((id) => places.basics(id))),
    getStats(ids),
  ]);
  const cafes = found.filter((place) => place !== null);
  const missing = Math.min(ids.length, MAX_SHOWN) - cafes.length;

  return (
    <>
      <SavedOnMap pins={cafes.map(({ id, name, lat, lng }) => ({ id, name, lat, lng }))} />
      <div className="panel-pad"><h2>Saved cafés</h2></div>
      {ids.length === 0 && (
        <div className="panel-pad empty">
          <p>Nothing saved yet. Press the bookmark on any café to keep it here.</p>
          <Link className="button" href="/">Find a café</Link>
        </div>
      )}
      {missing > 0 && (
        <p className="notice">{missing === 1 ? "1 saved café is" : `${missing} saved cafés are`} no longer listed.</p>
      )}
      <ul className="cafe-list">
        {cafes.map((place) => {
          const placeStats = stats.get(place.id) ?? EMPTY_STATS;
          return (
            <li key={place.id} className="cafe">
              <div className="cafe-top">
                <h3><Link className="cafe-link" href={`/cafe/${encodeURIComponent(place.id)}`}>{place.name}</Link></h3>
                <SaveButton placeId={place.id} name={place.name} saved signedIn />
              </div>
              <p className="facts"><GoogleRating place={place} /><Rating stats={placeStats} /></p>
              <p className="facts"><OpenStatus openNow={place.openNow} /><span className="muted">{place.address}</span></p>
              <Readings stats={placeStats} />
            </li>
          );
        })}
      </ul>
      {ids.length > MAX_SHOWN && <p className="panel-pad muted">Showing your {MAX_SHOWN} most recent.</p>}
      {!usingSampleCafes && cafes.length > 0 && <p className="panel-pad google-credit" translate="no">Google Maps</p>}
    </>
  );
}
