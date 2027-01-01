"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Icon } from "./icons";
import { useCafeMap } from "./map-state";
import { useDismiss } from "./use-dismiss";

export function SearchBox({ userName, onSearch }: { userName: string | null; onSearch: (query: string) => void }) {
  const { search, searchNearMe } = useCafeMap();
  const pathname = usePathname();
  const [text, setText] = useState(search?.query ?? "");

  return (
    <header className="search-bar">
      {pathname === "/" ? (
        <span className="round" aria-hidden="true"><Icon name="cup" /></span>
      ) : (
        <Link className="round" href="/" aria-label="Back to results"><Icon name="back" /></Link>
      )}
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const query = text.trim();
          if (query) onSearch(query);
        }}
      >
        <input
          type="text"
          enterKeyHint="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search cafés or an area"
          aria-label="Search cafés or an area"
          maxLength={120}
        />
        {text && (
          <button
            type="button"
            className="round"
            aria-label="Clear search"
            onClick={() => {
              setText("");
              if (search?.query) searchNearMe();
            }}
          >
            <Icon name="close" />
          </button>
        )}
        <button className="round" aria-label="Search"><Icon name="search" /></button>
      </form>
      <Link className="round" href="/saved" aria-label="Saved cafés" title="Saved cafés"><Icon name="bookmark" /></Link>
      {userName ? (
        <AccountMenu name={userName} />
      ) : (
        <Link className="round" href={`/sign-in?next=${encodeURIComponent(pathname)}`} aria-label="Sign in" title="Sign in">
          <Icon name="person" />
        </Link>
      )}
    </header>
  );
}

function AccountMenu({ name }: { name: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div className="account" ref={ref}>
      <button type="button" className="avatar" aria-expanded={open} aria-label="Account" onClick={() => setOpen(!open)}>
        {Array.from(name.trim())[0]?.toUpperCase()}
      </button>
      {open && (
        <div className="popover account-menu">
          <p>Signed in as <strong>{name}</strong></p>
          <button
            type="button"
            className="button"
            onClick={async () => {
              await authClient.signOut();
              setOpen(false);
              router.replace("/");
              router.refresh();
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
