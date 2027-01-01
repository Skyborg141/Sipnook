# Sipnook

Opens on a map of cafés around you. Filter them by Wi-Fi, outlets, noise and seating, save favorites and post reviews.

**Live demo:** https://sipnook-app.vercel.app

Next.js 16, PostgreSQL (Drizzle ORM), Google Maps and Places, Better Auth.

## Run it

You need Node.js 22 or newer and Docker Desktop.

```
npm install
docker compose up -d
npm run setup
npm run dev
```

Open http://localhost:3000. It starts with 14 invented cafés placed around wherever you are.

No Docker? Copy `.env.example` to `.env`, set `DATABASE_URL` to any PostgreSQL database (Neon has a free tier), set `BETTER_AUTH_SECRET` to a long random string, then skip the `docker` line.

## Switch to real cafés

For testing, a free [Maps Demo Key](https://mapsplatform.google.com/maps-demo-key/) works for both variables, with no card needed. It allows 100 requests a day per API. For a public launch, use billed keys:

1. In the Google Cloud console, turn on billing, **Places API (New)** and **Maps JavaScript API**.
2. Make two keys and put them in `.env`:
   - `GOOGLE_PLACES_API_KEY`: restricted to Places API (New). Stays on the server.
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: restricted to Maps JavaScript API and your site's address. Visible in the browser.
3. Set a daily request quota on both APIs, so a bug or a bot can't run up a bill.
4. Restart the app. For production, also create a Map ID and run `npm run build` again.

What costs money at Google:

- Each visit loads the map once and makes one Places search.
- Each text search and each "Search this area" is one more search.
- Opening a café is one details request and one photo.
- Opening Saved is one request per saved café, because Google doesn't allow storing café names.

## How location works

The site asks for the visitor's location as soon as it opens. Browsers always show their own permission prompt the first time, and only offer it on `https://` addresses and `localhost`.

If the visitor says no, or leaves the prompt open for 6 seconds, the map starts from the rough city-level location Vercel works out from their network. An exact location that arrives later replaces it.

## Deploy to Vercel

1. Push this folder to a GitHub repository and import it at https://vercel.com/new.
2. In the project, open **Storage** and add a **Neon** Postgres database in Singapore. This fills in `DATABASE_URL`.
3. Under **Settings > Environment Variables**, add:
   - `BETTER_AUTH_SECRET`: a long random string
   - `GOOGLE_PLACES_API_KEY`
   - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`
   - `NEXT_PUBLIC_GOOGLE_MAP_ID`
4. Redeploy. Every build creates or updates the tables by itself.

Restrict the browser key to `https://your-site.vercel.app/*` once you know the address. Functions run in Singapore (`vercel.json`), so keep the database there too.

## How the filters work

Google has no data on outlets, noise or Wi-Fi quality, so those come from reviews written in this app.

- A reading appears once 3 people have answered it (`MIN_ANSWERS` in `src/lib/scales.ts`).
- Wi-Fi, outlets and seating filters mean "this or better". Noise means "this or quieter".
- Cafés with too few answers are listed separately under "Might match". At launch that is all of them, until people post reviews.

## Where things are

| Path | What it does |
| --- | --- |
| `src/db/schema.ts` | Tables. After a change, run `npm run db:generate`, then `npm run setup` |
| `src/lib/scales.ts` | Rating levels and filter rules |
| `src/lib/places/` | Google and sample café sources |
| `src/app/api/cafes/route.ts` | Nearby search |
| `src/app/actions.ts` | Save, review, delete |
| `src/components/map-state.tsx` | Location, searches, filters and what the map shows |
| `src/app/(map)/` | The map layout and the panels beside it |

Checks: `npm test`, `npm run typecheck`, `npm run lint`.

## Before going live

- Add an email service. Password reset and email verification need one and aren't set up.
- Publish terms of use and a privacy policy. Google requires both.
