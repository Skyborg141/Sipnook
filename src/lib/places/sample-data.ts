/** Invented cafes for development. None of these are real businesses, and the reviews are made up. */

export type SampleReview = {
  rating: number;
  wifi: number | null;
  outlets: number | null;
  noise: number | null;
  seating: number | null;
  body: string;
};

export type SampleCafe = {
  id: string;
  name: string;
  address: string;
  /** Metres from DEFAULT_CENTER. */
  east: number;
  north: number;
  opens: number;
  closes: number;
  reviews: SampleReview[];
};

const r = (
  rating: number,
  wifi: number | null,
  outlets: number | null,
  noise: number | null,
  seating: number | null,
  body = "",
): SampleReview => ({ rating, wifi, outlets, noise, seating, body });

export const SAMPLE_CAFES: SampleCafe[] = [
  {
    id: "sample-tin-kettle", name: "Tin Kettle", address: "Sample Road 1", east: 140, north: 190, opens: 8, closes: 22,
    reviews: [
      r(4, 4, 2, 3, 3, "Wi-Fi held up through a two-hour call. The sockets are all along the left wall, so get there early."),
      r(4, 4, 2, 3, 3, "Good filter coffee. Gets busy after five."),
      r(5, 5, 2, 2, 4, "Quiet before noon. I finished a whole chapter here."),
      r(4, 4, 1, 3, 3),
    ],
  },
  {
    id: "sample-blue-enamel", name: "Blue Enamel", address: "Sample Road 4", east: -330, north: 120, opens: 7, closes: 21,
    reviews: [
      r(5, 5, 3, 2, 4, "A socket at every table and nobody rushes you. Best place for a long work session."),
      r(5, 5, 3, 2, 5, "Upstairs is almost silent on weekdays."),
      r(4, 4, 3, 2, 4, "কাজ করার জন্য দারুণ জায়গা। কফির দাম একটু বেশি।"),
      r(5, 5, 3, 1, 4),
      r(4, 5, 2, 2, 4, "Coffee is fine, the room is the reason to come."),
    ],
  },
  {
    id: "sample-riverside-cup", name: "Riverside Cup", address: "Sample Ghat 2", east: 90, north: -520, opens: 10, closes: 23,
    reviews: [
      r(5, 1, 1, 4, 5, "Come for the evening breeze, not to work. No Wi-Fi at all."),
      r(4, 1, 1, 4, 5, "Big open terrace, easy with a group of eight."),
      r(4, 2, 1, 5, 4, "Loud after sunset but that's half the fun."),
    ],
  },
  {
    id: "sample-second-pour", name: "Second Pour", address: "Sample Lane 9", east: 560, north: 310, opens: 9, closes: 22,
    reviews: [
      r(4, 3, 2, 3, 2, "Six tables, so you may wait. The cortado is worth it."),
      r(3, 3, 2, 4, 2, "Elbow to elbow at lunch."),
      r(4, 4, 2, 3, 2),
    ],
  },
  {
    id: "sample-corner-press", name: "Corner Press", address: "Sample Road 12", east: -620, north: -210, opens: 8, closes: 20,
    reviews: [
      r(3, 2, 1, 2, 3, "Calm, but the connection kept dropping. Bring your own data."),
      r(4, 2, 1, 2, 3, "Nice and quiet for reading."),
      r(3, 3, 1, 2, 3),
    ],
  },
  {
    id: "sample-paper-lantern", name: "Paper Lantern", address: "Sample Lane 3", east: 380, north: -250, opens: 11, closes: 23,
    reviews: [
      r(4, 4, 2, 4, 4, "Music is up, seats are soft. More for friends than laptops."),
      r(4, 3, 2, 4, 4),
      r(5, 4, 2, 4, 4, "আড্ডার জন্য ভালো, চেয়ারগুলো আরামদায়ক।"),
      r(3, 4, 1, 5, 4, "Had to shout by 8 pm."),
    ],
  },
  {
    id: "sample-long-table", name: "The Long Table", address: "Sample Avenue 21", east: -180, north: 880, opens: 8, closes: 23,
    reviews: [
      r(5, 5, 3, 3, 5, "One huge shared table with power strips down the middle."),
      r(4, 4, 3, 3, 5, "Always space, even in exam season."),
      r(4, 5, 3, 3, 4),
      r(4, 4, 3, 4, 5, "Study groups can get chatty in the afternoon."),
    ],
  },
  {
    id: "sample-north-window", name: "North Window", address: "Sample Avenue 30", east: 760, north: 980, opens: 9, closes: 21,
    reviews: [
      r(5, 4, 2, 1, 2, "Library quiet. Only eight seats, all by the window."),
      r(4, 4, 2, 2, 2, "People whisper here. Lovely."),
      r(5, 4, 2, 1, 3),
    ],
  },
  {
    id: "sample-half-moon", name: "Half Moon Coffee", address: "Sample Road 44", east: -1090, north: 420, opens: 10, closes: 22,
    reviews: [
      r(4, 4, 2, 3, 4, "Opened recently. Friendly staff."),
      r(4, 4, null, 3, 4),
    ],
  },
  {
    id: "sample-steel-drum", name: "Steel Drum Roasters", address: "Sample Road 50", east: 1260, north: -60, opens: 8, closes: 19,
    reviews: [
      r(5, 3, 1, 4, 2, "They roast in the room, so it's noisy and smells wonderful."),
      r(5, 3, 1, 4, 1, "Mostly takeaway, two stools."),
      r(4, 2, 1, 4, 2),
    ],
  },
  {
    id: "sample-garden-gate", name: "Garden Gate", address: "Sample Lane 18", east: -880, north: -760, opens: 9, closes: 20,
    reviews: [
      r(4, 3, 1, 2, 5, "Tables under the trees. Your battery had better be full."),
      r(5, 3, 1, 2, 5, "So much space, and quiet apart from the birds."),
      r(4, 3, 2, 2, 4),
    ],
  },
  {
    id: "sample-late-shift", name: "Late Shift", address: "Sample Avenue 7", east: 1020, north: 560, opens: 15, closes: 24,
    reviews: [
      r(4, 5, 3, 3, 3, "Open until midnight and the Wi-Fi is quick."),
      r(4, 5, 2, 3, 3),
      r(3, 4, 3, 3, 3, "Food is average, sockets are plentiful."),
    ],
  },
  {
    id: "sample-first-light", name: "First Light", address: "Sample Road 61", east: -1480, north: -240, opens: 6, closes: 14,
    reviews: [],
  },
  {
    id: "sample-station-brew", name: "Station Brew", address: "Sample Station Road 2", east: 250, north: 1620, opens: 6, closes: 23,
    reviews: [r(3, 2, 2, 5, 3, "Fine while you wait for a train.")],
  },
];
