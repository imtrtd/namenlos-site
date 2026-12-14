/** Reads editable content, with a short cache and a hard timeout (server-only). */
import { FLASH, WORKS, type FlashItem, type WorkItem } from "@/lib/catalog";
import { getSql } from "@/lib/db";
import { FALLBACK_EVENTS, type TourEvent } from "@/lib/events";

export type SiteContent = {
  /** lang → key → replacement text */
  texts: Record<string, Record<string, string>>;
  events: TourEvent[];
  designs: FlashItem[];
  /** Finished works, oldest photo first per the admin order. */
  works: WorkItem[];
  /** event id → photo ids, oldest first */
  photos: Record<string, number[]>;
  database: boolean;
};

const fallback = (): SiteContent => ({
  texts: {},
  events: FALLBACK_EVENTS,
  designs: FLASH,
  works: WORKS,
  photos: {},
  database: false,
});

const TTL_MS = 30_000;
const TIMEOUT_MS = 4_000;
let cache: { at: number; value: SiteContent } | null = null;

export function clearContentCache(): void {
  cache = null;
}

async function query(): Promise<SiteContent> {
  const sql = await getSql();
  const texts: SiteContent["texts"] = {};
  for (const r of await sql<{ lang: string; key: string; value: string }>`
    select lang, key, value from site_texts`) {
    (texts[r.lang] ??= {})[r.key] = r.value;
  }
  const events = await sql<TourEvent>`
    select id, event_date as date, city, venue, address, tickets from events order by event_date`;
  const photos: SiteContent["photos"] = {};
  for (const r of await sql<{ id: number; event_id: string }>`
    select id, event_id from event_photos order by id`) {
    (photos[r.event_id] ??= []).push(r.id);
  }
  const designs = (
    await sql<Omit<FlashItem, "desc"> & { desc_en: string; desc_de: string; desc_ru: string; desc_uk: string }>`
      select id, img, title, style, price, status, desc_en, desc_de, desc_ru, desc_uk
      from designs order by position, id`
  ).map(({ desc_en, desc_de, desc_ru, desc_uk, ...d }) => ({
    ...d,
    desc: { en: desc_en, de: desc_de, ru: desc_ru, uk: desc_uk },
  }));
  const works = (
    await sql<
      Omit<WorkItem, "place" | "desc"> & {
        place_en: string;
        place_de: string;
        place_ru: string;
        place_uk: string;
        desc_en: string;
        desc_de: string;
        desc_ru: string;
        desc_uk: string;
      }
    >`
      select id, img, title, style, year, size,
        place_en, place_de, place_ru, place_uk, desc_en, desc_de, desc_ru, desc_uk
      from works order by position, id`
  ).map(({ place_en, place_de, place_ru, place_uk, desc_en, desc_de, desc_ru, desc_uk, ...w }) => ({
    ...w,
    place: { en: place_en, de: place_de, ru: place_ru, uk: place_uk },
    desc: { en: desc_en, de: desc_de, ru: desc_ru, uk: desc_uk },
  }));
  return { texts, events, designs, works, photos, database: true };
}

/** Never throws: public pages must render even when the database is down. */
export async function readContent(): Promise<SiteContent> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.value;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const value = await Promise.race([
      query(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("content query timed out")), TIMEOUT_MS);
      }),
    ]);
    cache = { at: Date.now(), value };
    return value;
  } catch (err) {
    console.error("[content] using built-in content", err instanceof Error ? err.message : err);
    const value = cache?.value ?? fallback();
    cache = { at: Date.now(), value };
    return value;
  } finally {
    clearTimeout(timer);
  }
}

export type DatabaseState = "ok" | "missing" | "no-tables" | "unreachable";

/** Uncached check for the /admin setup message. */
export async function databaseState(): Promise<DatabaseState> {
  try {
    const sql = await getSql();
    await sql`select 1 from site_texts, events, event_photos, admin_login_attempts, designs, design_images, works, work_images, booking_photos limit 1`;
    await sql`select status from bookings limit 1`;
    return "ok";
  } catch (err) {
    const { code, message = "" } = err as { code?: string; message?: string };
    if (message.includes("DATABASE_URL is not set")) return "missing";
    if (code === "42P01" || code === "42703") return "no-tables";
    console.error("[content] database check failed", message);
    return "unreachable";
  }
}
