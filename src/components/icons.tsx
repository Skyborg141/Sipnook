const PATHS = {
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.4 15.4 20.5 20.5",
  close: "M6 6l12 12M18 6 6 18",
  bookmark: "M7 4.5h10v15l-5-3.7-5 3.7z",
  person: "M12 4.5a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5zM4.8 20c.6-3.6 3.4-5.5 7.2-5.5s6.6 1.9 7.2 5.5",
  locate: "M12 7.500a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 2.500v3M12 18.500v3M2.5 12h3M18.5 12h3",
  back: "M14.5 5.5 8 12l6.5 6.5",
  directions: "M5 19v-6.500a3 3 0 0 1 3-3h10.500M14.5 5.500l4 4-4 4",
  cup: "M5 8h11v5.500a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 9.500h1.500a2.5 2.5 0 0 1 0 5H16",
  down: "M7 10l5 5 5-5",
} as const;

export function Icon({ name, size = 22 }: { name: keyof typeof PATHS; size?: number }) {
  return (
    <svg className={`icon icon-${name}`} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
