/** Server functions for editable content. Every write goes through adminSql(). */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { SiteContent } from "./content.server";

export type { SiteContent };

export const MAX_PHOTO_BYTES = 1_200_000;
export const MAX_PHOTOS_PER_EVENT = 30;

export const getContent = createServerFn({ method: "GET" }).handler(async () => {
  const { readContent } = await import("./content.server");
  return readContent();
});

export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { adminConfigured, isAdmin } = await import("./admin/session.server");
  const { databaseState } = await import("./content.server");
  return { configured: adminConfigured(), database: await databaseState(), loggedIn: isAdmin() };
});

export const adminLogin = createServerFn({ method: "POST" })
  .validator(z.object({ password: z.string().max(200) }))
  .handler(async ({ data }) => {
    const { login } = await import("./admin/session.server");
    return login(data.password);
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { logout } = await import("./admin/session.server");
  logout();
});

/** The only way writes reach the database: checks the admin cookie first. */
async function adminSql() {
  const { requireAdmin } = await import("./admin/session.server");
  requireAdmin();
  const { getSql } = await import("./db");
  return getSql();
}

async function changed() {
  const { clearContentCache } = await import("./content.server");
  clearContentCache();
}

export const saveText = createServerFn({ method: "POST" })
  .validator(
    z.object({
      lang: z.enum(["en", "de", "ru", "uk"]),
      key: z.string().regex(/^[a-z0-9._-]{1,80}$/i),
      value: z.string().max(4000),
    }),
  )
  .handler(async ({ data }) => {
    const sql = await adminSql();
    const value = data.value.trim();
    if (!value) {
      // Empty restores the built-in text.
      await sql`delete from site_texts where lang = ${data.lang} and key = ${data.key}`;
    } else {
      await sql`
        insert into site_texts (lang, key, value) values (${data.lang}, ${data.key}, ${value})
        on conflict (lang, key) do update set value = excluded.value, updated_at = now()`;
    }
    await changed();
  });

export const saveEvent = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().regex(/^[a-z0-9-]{0,60}$/),
      date: z.iso.date(),
      city: z.string().trim().min(1).max(80),
      venue: z.string().trim().max(120),
      address: z.string().trim().max(200),
      tickets: z.union([z.literal(""), z.url({ protocol: /^https$/ }).max(400)]),
    }),
  )
  .handler(async ({ data }) => {
    const sql = await adminSql();
    const id = data.id || `ev-${data.date}-${Math.random().toString(36).slice(2, 7)}`;
    await sql`
      insert into events (id, event_date, city, venue, address, tickets)
      values (${id}, ${data.date}, ${data.city}, ${data.venue}, ${data.address}, ${data.tickets})
      on conflict (id) do update set event_date = excluded.event_date, city = excluded.city,
        venue = excluded.venue, address = excluded.address, tickets = excluded.tickets`;
    await changed();
  });

export const deleteEvent = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(60) }))
  .handler(async ({ data }) => {
    const sql = await adminSql();
    await sql`delete from events where id = ${data.id}`;
    await changed();
  });

export const addPhoto = createServerFn({ method: "POST" })
  .validator(
    z.object({
      eventId: z.string().max(60),
      base64: z.string().max(Math.ceil(MAX_PHOTO_BYTES / 3) * 4),
      width: z.number().int().min(1).max(4000),
      height: z.number().int().min(1).max(4000),
    }),
  )
  .handler(async ({ data }) => {
    const sql = await adminSql();
    const bytes = Buffer.from(data.base64, "base64");
    // The browser re-encodes to JPEG (dropping EXIF/GPS); accept nothing else.
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      throw new Error("Only JPEG images are accepted");
    }
    const { todayKey } = await import("./events");
    const [event] = await sql<{ date: string; photos: number }>`
      select event_date as date,
        (select count(*)::int from event_photos p where p.event_id = e.id) as photos
      from events e where id = ${data.eventId}`;
    if (!event || event.date >= todayKey()) throw new Error("Photos are added to past events only");
    if (event.photos >= MAX_PHOTOS_PER_EVENT) throw new Error("Photo limit reached for this event");
    await sql`
      insert into event_photos (event_id, data, width, height)
      values (${data.eventId}, ${bytes}, ${data.width}, ${data.height})`;
    await changed();
  });

export const deletePhoto = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const sql = await adminSql();
    await sql`delete from event_photos where id = ${data.id}`;
    await changed();
  });
