import Link from "next/link";

export default function CafeNotFound() {
  return (
    <div className="panel-pad empty">
      <h2>Café not found</h2>
      <p>It may have closed, or the link may be wrong.</p>
      <Link className="button" href="/">Show cafés near me</Link>
    </div>
  );
}
