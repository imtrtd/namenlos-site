export const KINKY_WEB = "https://www.kinky-on.com/";
export const KINKY_IG = "https://instagram.com/kinky_on_tour";
export const NAMENLOS_IG = "https://instagram.com/namenlos_tattoo";

export type TourEvent = {
  id: string;
  /** yyyy-mm-dd */
  date: string;
  city: string;
  venue: string;
  address: string;
  tickets: string;
};

/** Used only while the database is not configured or unreachable. */
export const FALLBACK_EVENTS: TourEvent[] = [
  {
    id: "berlin-2410",
    date: "2026-10-24",
    city: "Berlin",
    venue: "Alte Münze",
    address: "Molkenmarkt 2, 10179 Berlin-Mitte",
    tickets: "https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/69a9873290e1773b39932a11",
  },
  {
    id: "leipzig-0711",
    date: "2026-11-07",
    city: "Leipzig",
    venue: "Westhafen",
    address: "Ernst-Keil-Str. 16, 04179 Leipzig",
    tickets: "https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/6936f25445b22c71e0e921f1",
  },
  {
    id: "nuernberg-2011",
    date: "2026-11-20",
    city: "Nürnberg",
    venue: "Die Rakete",
    address: "Vogelweiherstr. 64, 90441 Nürnberg",
    tickets: "https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/695bc5c398cc126ea2638447",
  },
];

/** Today in Berlin as yyyy-mm-dd, so an event stays "upcoming" through its own day. */
export function todayKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function upcomingEvents(events: TourEvent[], now?: Date): TourEvent[] {
  const today = todayKey(now);
  return events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date));
}

export function pastEvents(events: TourEvent[], now?: Date): TourEvent[] {
  const today = todayKey(now);
  return events.filter((e) => e.date < today).sort((a, b) => b.date.localeCompare(a.date));
}

/** "2026 · BERLIN · 24.10" */
export function eventLine(e: TourEvent): string {
  const [y, m, d] = e.date.split("-");
  return `${y} · ${e.city.toUpperCase()} · ${d}.${m}`;
}
