"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { setSaved } from "@/app/actions";
import { Icon } from "./icons";
import { useCafeMap } from "./map-state";

type Props = {
  placeId: string;
  name: string;
  saved: boolean;
  signedIn: boolean;
  withLabel?: boolean;
};

export function SaveButton({ placeId, name, saved: initial, signedIn, withLabel = false }: Props) {
  const pathname = usePathname();
  const map = useCafeMap();
  const [saved, setLocal] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const className = withLabel ? "save button" : "save round";

  if (!signedIn) {
    return (
      <Link className={className} href={`/sign-in?next=${encodeURIComponent(pathname)}`} aria-label={`Sign in to save ${name}`}>
        <Icon name="bookmark" size={20} /> {withLabel && "Save"}
      </Link>
    );
  }

  function toggle() {
    const next = !saved;
    setLocal(next);
    setError(null);
    startTransition(async () => {
      const result = await setSaved(placeId, next).catch(() => ({ ok: false as const, error: "Not saved. Try again." }));
      if (result.ok) map.setSaved(placeId, next);
      else {
        setLocal(!next);
        setError(result.error);
      }
    });
  }

  return (
    <span className="save-wrap">
      <button
        type="button"
        className={className}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${name} from saved` : `Save ${name}`}
        disabled={pending}
        onClick={toggle}
      >
        <Icon name="bookmark" size={20} /> {withLabel && (saved ? "Saved" : "Save")}
      </button>
      {error && <span className="error" role="alert">{error}</span>}
    </span>
  );
}
