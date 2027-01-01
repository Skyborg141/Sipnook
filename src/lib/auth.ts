import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import * as schema from "@/db/schema";

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

/** On Vercel the address comes from Vercel's own variables, so there is nothing to set by hand. */
function siteUrl(): string | undefined {
  const { BETTER_AUTH_URL, VERCEL_ENV, VERCEL_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  if (BETTER_AUTH_URL) return BETTER_AUTH_URL;
  const host = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_URL;
  return host && `https://${host}`;
}

export const googleSignInEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  baseURL: siteUrl(),
  // Each deployment also has its own vercel.app address.
  trustedOrigins: process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : [],
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: googleSignInEnabled
    ? { google: { clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET! } }
    : {},
  plugins: [nextCookies()],
});

/** The signed-in person, or null. Looked up once per request. */
export const getUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user ?? null;
});
