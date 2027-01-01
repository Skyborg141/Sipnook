import type { Pin } from "./map-state";

export function MapPin({ pin, active }: { pin: Pin; active: boolean }) {
  return (
    <span className="pin" data-active={active || undefined} data-faded={pin.faded || undefined}>
      <svg viewBox="0 0 30 38" width="30" height="38" aria-hidden="true">
        <path className="pin-body" d="M15 1.5C7.5 1.5 1.5 7.4 1.5 14.8 1.5 24 15 36.5 15 36.500S28.5 24 28.5 14.800C28.5 7.4 22.5 1.5 15 1.500z" />
        <path className="pin-cup" d="M8.8 10.500h10v5a4.2 4.2 0 0 1-4.2 4.200H13a4.2 4.2 0 0 1-4.2-4.200zM18.8 11.700h1.300a2 2 0 0 1 0 4h-1.3" />
      </svg>
      <span className="pin-name">{pin.name}</span>
    </span>
  );
}
