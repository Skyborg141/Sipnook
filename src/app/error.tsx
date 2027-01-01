"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="page empty">
      <h1>This page didn&apos;t load</h1>
      <p>The database or Google Places may be unavailable. The server log has the details.</p>
      <button type="button" className="button" onClick={reset}>Try again</button>
    </main>
  );
}
