import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page empty">
      <h1>Page not found</h1>
      <p>This café may have closed, or the link may be wrong.</p>
      <Link className="button" href="/">Find a café</Link>
    </main>
  );
}
