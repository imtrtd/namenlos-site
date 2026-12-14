/** Admin-only server functions for designs, works, prices and sessions. */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_PHOTO_BYTES } from "./content";

export const SESSION_STATUSES = ["new", "confirmed", "done", "cancelled"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export type Session = {
  id: number;
  created: string;
  name: string;
  contact: string;
  instagram: string;
  idea: string;
  placement: string;
  size: string;
  wished: string;
  status: SessionStatus;
  date: string;
  time: string;
  price: string;
  note: string;
  /** Ids of photos the client attached (see /api/booking-photo/$id). */
  photos: number[];
};

/** Every call checks the admin cookie before touching the database. */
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

const price = z.string().trim().max(40);
const text = z.string().trim().max(300);

export const saveDesign = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().regex(/^[a-z0-9-]{0,40}$/),
      title: z.string().trim().min(1).max(120),
      style: z.string().trim().max(80),
      price,
      status: z.enum(["available", "reserved", "ordered"]),
      desc: z.object({ en: text, de: text, ru: text, uk: text }),
      image: z
        .string()
        .max(Math.ceil(MAX_PHOTO_BYTES / 3) * 4)
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    const sql = await adminSql();
    const id = data.id || `d-${Date.now().toString(36)}`;
    let img: string | null = null;
    if (data.image) {
      const bytes = Buffer.from(data.image, "base64");
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
        throw new Error("Only JPEG images are accepted");
      }
      const [row] = await sql<{ id: number }>`
        insert into design_images (data) values (${bytes}) returning id`;
      img = `/api/design-image/${row.id}`;
    }
    const [old] = await sql<{ img: string }>`select img from designs where id = ${id}`;
    if (!old && !img) throw new Error("Добавь картинку эскиза");
    const { en, de, ru, uk } = data.desc;
    await sql`
      insert into designs (id, title, style, price, status, img, desc_en, desc_de, desc_ru, desc_uk, position)
      values (${id}, ${data.title}, ${data.style}, ${data.price}, ${data.status}, ${img ?? old?.img ?? ""},
        ${en}, ${de}, ${ru}, ${uk}, (select coalesce(max(position), 0) + 1 from designs))
      on conflict (id) do update set title = excluded.title, style = excluded.style,
        price = excluded.price, status = excluded.status, img = excluded.img,
        desc_en = excluded.desc_en, desc_de = excluded.desc_de,
        desc_ru = excluded.desc_ru, desc_uk = excluded.desc_uk`;
    if (img && old) await removeImage(sql, old.img);
    await changed();
  });

async function removeImage(sql: Awaited<ReturnType<typeof adminSql>>, img: string) {
  const id = /^\/api\/design-image\/(\d+)$/.exec(img)?.[1];
  if (id) await sql`delete from design_images where id = ${Number(id)}`;
}

export const deleteDesign = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const sql = await adminSql();
    const [old] = await sql<{ img: string }>`delete from designs where id = ${data.id} returning img`;
    if (old) await removeImage(sql, old.img);
    await changed();
  });

export const saveMinPrice = createServerFn({ method: "POST" })
  .validator(z.object({ value: price.min(1) }))
  .handler(async ({ data }) => {
    const sql = await adminSql();
    await sql`
      insert into site_texts (lang, key, value) values ('all', 'price.min', ${data.value})
      on conflict (lang, key) do update set value = excluded.value, updated_at = now()`;
    await changed();
  });

/** POST so that client data is never cached on the way. */
export const listSessions = createServerFn({ method: "POST" }).handler(async () => {
  const sql = await adminSql();
  return sql<Session>`
    select id, to_char(created_at, 'YYYY-MM-DD') as created, name, contact,
      coalesce(instagram, '') as instagram, coalesce(idea, '') as idea,
      coalesce(placement, '') as placement, coalesce(size, '') as size,
      coalesce(when_label, '') as wished, status,
      session_date as date, session_time as time, price, note,
      coalesce(
        (select array_agg(p.id order by p.id) from booking_photos p where p.booking_id = bookings.id),
        '{}'
      ) as photos
    from bookings order by created_at desc limit 300`;
});

export const saveSession = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.number().int().min(0),
      name: z.string().trim().min(1).max(120),
      contact: z.string().trim().max(180),
      idea: z.string().trim().max(2000),
      status: z.enum(SESSION_STATUSES),
      date: z.union([z.literal(""), z.iso.date()]),
      time: z.string().regex(/^(\d{2}:\d{2})?$/),
      price,
      note: z.string().trim().max(2000),
    }),
  )
  .handler(async ({ data: d }) => {
    const sql = await adminSql();
    if (d.id) {
      await sql`
        update bookings set name = ${d.name}, contact = ${d.contact}, idea = ${d.idea},
          status = ${d.status}, session_date = ${d.date}, session_time = ${d.time},
          price = ${d.price}, note = ${d.note}
        where id = ${d.id}`;
    } else {
      await sql`
        insert into bookings (name, contact, idea, status, session_date, session_time, price, note)
        values (${d.name}, ${d.contact}, ${d.idea}, ${d.status}, ${d.date}, ${d.time}, ${d.price}, ${d.note})`;
    }
  });

export const deleteSession = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.number().int().positive() }))
  .handler(async ({ data }) => {
    const sql = await adminSql();
    await sql`delete from bookings where id = ${data.id}`;
  });


/** Portfolio of finished works: photo, placement and description, per language. */
const place = z.string().trim().max(160);

export const saveWork = createServerFn({ method: "POST" })
  .validator(
    z.object({
      id: z.string().regex(/^[a-z0-9-]{0,40}$/),
      title: z.string().trim().min(1).max(120),
      style: z.string().trim().max(80),
      year: z.string().trim().max(10),
      size: z.string().trim().max(20),
      place: z.object({ en: place, de: place, ru: place, uk: place }),
      desc: z.object({ en: text, de: text, ru: text, uk: text }),
      image: z
        .string()
        .max(Math.ceil(MAX_PHOTO_BYTES / 3) * 4)
        .optional(),
    }),
  )
  .handler(async ({ data }) => {
    const sql = await adminSql();
    const id = data.id || `p-${Date.now().toString(36)}`;
    let img: string | null = null;
    if (data.image) {
      const bytes = Buffer.from(data.image, "base64");
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
        throw new Error("Only JPEG images are accepted");
      }
      const [row] = await sql<{ id: number }>`
        insert into work_images (data) values (${bytes}) returning id`;
      img = `/api/work-image/${row.id}`;
    }
    const [old] = await sql<{ img: string }>`select img from works where id = ${id}`;
    if (!old && !img) throw new Error("Добавь фото работы");
    const { en, de, ru, uk } = data.desc;
    const where = data.place;
    await sql`
      insert into works (id, title, style, year, size, img,
        place_en, place_de, place_ru, place_uk, desc_en, desc_de, desc_ru, desc_uk, position)
      values (${id}, ${data.title}, ${data.style}, ${data.year}, ${data.size}, ${img ?? old?.img ?? ""},
        ${where.en}, ${where.de}, ${where.ru}, ${where.uk},
        ${en}, ${de}, ${ru}, ${uk}, (select coalesce(max(position), 0) + 1 from works))
      on conflict (id) do update set title = excluded.title, style = excluded.style,
        year = excluded.year, size = excluded.size, img = excluded.img,
        place_en = excluded.place_en, place_de = excluded.place_de,
        place_ru = excluded.place_ru, place_uk = excluded.place_uk,
        desc_en = excluded.desc_en, desc_de = excluded.desc_de,
        desc_ru = excluded.desc_ru, desc_uk = excluded.desc_uk`;
    if (img && old) await removeWorkImage(sql, old.img);
    await changed();
  });

async function removeWorkImage(sql: Awaited<ReturnType<typeof adminSql>>, img: string) {
  const id = /^\/api\/work-image\/(\d+)$/.exec(img)?.[1];
  if (id) await sql`delete from work_images where id = ${Number(id)}`;
}

export const deleteWork = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().max(40) }))
  .handler(async ({ data }) => {
    const sql = await adminSql();
    const [old] = await sql<{ img: string }>`delete from works where id = ${data.id} returning img`;
    if (old) await removeWorkImage(sql, old.img);
    await changed();
  });
