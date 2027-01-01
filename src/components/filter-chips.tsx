"use client";

import { useState } from "react";
import { filterLevels, filterText, SCALE_KEYS, SCALES, type ScaleKey } from "@/lib/scales";
import { Glyph } from "./glyph";
import { Icon } from "./icons";
import { useCafeMap } from "./map-state";
import { useDismiss } from "./use-dismiss";

export function FilterChips() {
  const { filters, setFilters, filtering, openOnly, setOpenOnly } = useCafeMap();
  return (
    <div className="chips" role="group" aria-label="Filters">
      {SCALE_KEYS.map((key) => (
        <ScaleChip key={key} scale={key} value={filters[key]} onChange={(level) => setFilters({ ...filters, [key]: level })} />
      ))}
      <button type="button" className="chip" aria-pressed={openOnly} onClick={() => setOpenOnly(!openOnly)}>Open now</button>
      {(filtering || openOnly) && (
        <button
          type="button"
          className="chip"
          onClick={() => {
            setFilters({});
            setOpenOnly(false);
          }}
        >
          <Icon name="close" size={16} /> Clear
        </button>
      )}
    </div>
  );
}

function ScaleChip({ scale, value, onChange }: { scale: ScaleKey; value?: number; onChange: (level?: number) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss<HTMLDivElement>(open, () => setOpen(false));
  const { label } = SCALES[scale];
  const options = [undefined, ...filterLevels(scale)];
  return (
    <div className="chip-wrap" ref={ref}>
      <button type="button" className="chip" aria-expanded={open} data-on={value !== undefined || undefined} onClick={() => setOpen(!open)}>
        {value === undefined ? label : `${label}: ${filterText(scale, value).toLowerCase()}`}
        <Icon name="down" size={16} />
      </button>
      {open && (
        <fieldset className="popover chip-menu">
          <legend className="visually-hidden">{label}</legend>
          {options.map((level) => (
            <label key={level ?? "any"}>
              <input type="radio" name={scale} checked={value === level} onChange={() => onChange(level)} onClick={() => setOpen(false)} />
              <span>{filterText(scale, level)}</span>
              {level !== undefined && <Glyph scale={scale} level={level} />}
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}
