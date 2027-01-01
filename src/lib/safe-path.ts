/** Only allow redirects to a path on this site. */
export function safePath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  try {
    const url = new URL(value, "http://site.invalid");
    return url.host === "site.invalid" ? url.pathname + url.search : "/";
  } catch {
    return "/";
  }
}
