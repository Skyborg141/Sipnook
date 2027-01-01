import "server-only";

const WINDOW = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

/**
 * Slows down anyone hammering the search, since each search can cost money at Google.
 * It lives in one server's memory, so also set a daily quota in the Google Cloud console.
 */
export function allowRequest(key: string, limit: number, now = Date.now()): boolean {
  if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW });
    return true;
  }
  entry.count++;
  return entry.count <= limit;
}
