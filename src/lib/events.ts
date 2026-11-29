export const KINKY_WEB = "https://www.kinky-on.com/";
export const KINKY_IG = "https://instagram.com/kinky_on_tour";
export const NAMENLOS_IG = "https://instagram.com/namenlos_tattoo";

export type TourEvent = {
  id: string;
  line: string;
  city: string;
  venue: string;
  address: string;
  date: string;
  tickets: string;
};

export const EVENTS: TourEvent[] = [
  {
    id: "berlin-2410",
    line: "2026 · BERLIN · 24.10",
    city: "Berlin",
    venue: "Alte Münze",
    address: "Molkenmarkt 2, 10179 Berlin-Mitte",
    date: "24.10.2026",
    tickets: "https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/69a9873290e1773b39932a11",
  },
  {
    id: "leipzig-0711",
    line: "2026 · LEIPZIG · 07.11",
    city: "Leipzig",
    venue: "Westhafen",
    address: "Ernst-Keil-Str. 16, 04179 Leipzig",
    date: "07.11.2026",
    tickets: "https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/6936f25445b22c71e0e921f1",
  },
  {
    id: "nuernberg-2011",
    line: "2026 · NÜRNBERG · 20.11",
    city: "Nürnberg",
    venue: "Die Rakete",
    address: "Vogelweiherstr. 64, 90441 Nürnberg",
    date: "20.11.2026",
    tickets: "https://www.eventim-light.com/de/a/66cee86e5f95d22f84e3da80/e/695bc5c398cc126ea2638447",
  },
];

/** "dd.mm.yyyy" → event day as yyyy-mm-dd (for string comparison). */
function dayKey(date: string): string {
  const [d, m, y] = date.split(".");
  return `${y}-${m}-${d}`;
}

/** Today in Berlin as yyyy-mm-dd, so an event stays listed through its own day. */
function todayKey(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Events that have not happened yet, soonest first. Past dates drop off automatically. */
export function upcomingEvents(now: Date = new Date()): TourEvent[] {
  const today = todayKey(now);
  return EVENTS.filter((ev) => dayKey(ev.date) >= today).sort((a, b) =>
    dayKey(a.date).localeCompare(dayKey(b.date)),
  );
}
