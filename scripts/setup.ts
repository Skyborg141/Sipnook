/**
 * Creates .env, builds the tables and adds the sample cafes. Safe to run again.
 * Vercel runs it before every build. Sample cafes are skipped once there is a Google key.
 */
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";
import { cafe, review, user } from "../src/db/schema";
import { SAMPLE_CAFES } from "../src/lib/places/sample-data";

const onVercel = Boolean(process.env.VERCEL);

if (!onVercel && !existsSync(".env")) {
  const secret = randomBytes(32).toString("base64url");
  const example = readFileSync(".env.example", "utf8");
  writeFileSync(".env", example.replace(/^BETTER_AUTH_SECRET=.*$/m, `BETTER_AUTH_SECRET=${secret}`));
  console.log("Created .env with a new secret.");
}
config({ quiet: true });

// Table changes need a direct connection. Neon provides one alongside the pooled address.
const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const attempts = onVercel ? 3 : 15;

/** `docker compose up -d` returns before PostgreSQL is ready, so keep trying for a while. */
async function connect(): Promise<Client> {
  for (let attempt = 1; ; attempt++) {
    const client = new Client({ connectionString: databaseUrl });
    try {
      await client.connect();
      return client;
    } catch (error) {
      await client.end().catch(() => {});
      if (attempt === attempts) throw error;
      if (attempt === 1) console.log("Waiting for PostgreSQL...");
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

async function main() {
  if (!databaseUrl) throw new Error("DATABASE_URL is not set.");
  if (!process.env.BETTER_AUTH_SECRET) throw new Error("BETTER_AUTH_SECRET is not set.");
  const client = await connect();
  const db = drizzle(client);

  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Tables are up to date.");

  if (!process.env.GOOGLE_PLACES_API_KEY) {
    const reviewers = [1, 2, 3, 4, 5].map((n) => ({
      id: `sample-user-${n}`,
      name: `Sample reviewer ${n}`,
      email: `sample${n}@example.invalid`, // No password is set, so nobody can sign in as these.
    }));
    await db.insert(user).values(reviewers).onConflictDoNothing();
    await db.insert(cafe).values(SAMPLE_CAFES.map((c) => ({ placeId: c.id }))).onConflictDoNothing();
    await db
      .insert(review)
      .values(
        SAMPLE_CAFES.flatMap((c, i) =>
          c.reviews.map((sample, j) => {
            const when = new Date(Date.now() - (i * 2 + j * 9 + 1) * 86_400_000);
            return { ...sample, placeId: c.id, userId: reviewers[j].id, createdAt: when, updatedAt: when };
          }),
        ),
      )
      .onConflictDoNothing();
    console.log(`Added ${SAMPLE_CAFES.length} sample cafes.`);
  }

  await client.end();
  if (!onVercel) console.log("Ready. Start the app with: npm run dev");
}

main().catch((error) => {
  console.error("\nSetup failed:", error.message || error.code || error);
  console.error(
    onVercel
      ? "Check the project's environment variables in Vercel, then redeploy."
      : "Check that PostgreSQL is running and that DATABASE_URL in .env is right.",
  );
  process.exit(1);
});
