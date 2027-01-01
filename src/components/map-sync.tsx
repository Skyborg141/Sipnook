"use client";

import { useEffect } from "react";
import { useCafeMap, type Pin } from "./map-state";

/** Highlights one cafe on the map while its panel is open. */
export function SelectOnMap({ id, name, lat, lng }: Pin) {
  const { select } = useCafeMap();
  useEffect(() => {
    select({ id, name, lat, lng });
  }, [select, id, name, lat, lng]);
  // Only when the panel closes, so the pin doesn't flicker while results load.
  useEffect(() => () => select(null), [select]);
  return null;
}

/** Shows the saved cafes on the map in place of the search results. */
export function SavedOnMap({ pins }: { pins: Pin[] }) {
  const { showSaved } = useCafeMap();
  const key = JSON.stringify(pins);
  useEffect(() => {
    showSaved(JSON.parse(key));
    return () => showSaved(null);
  }, [showSaved, key]);
  return null;
}
