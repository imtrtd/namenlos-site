import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { notifyNewBooking } from "@/lib/notify";

/** Photos a client may attach: few and small, re-encoded to JPEG on the device. */
export const MAX_BOOKING_PHOTOS = 3;
export const MAX_BOOKING_PHOTO_BYTES = 700_000;

const PhotoSchema = z.object({
  base64: z.string().max(Math.ceil(MAX_BOOKING_PHOTO_BYTES / 3) * 4),
  width: z.number().int().min(1).max(4000),
  height: z.number().int().min(1).max(4000),
});

const BookingSchema = z
  .object({
    kind: z.enum(["private", "org"]).default("private"),
    name: z.string().trim().min(1).max(120),
    contact: z.string().trim().max(180).optional().default(""),
    instagram: z.string().trim().max(80).optional().default(""),
    email: z.string().trim().max(120).optional().default(""),
    placement: z.string().trim().max(80).optional().default(""),
    size: z.string().trim().max(80).optional().default(""),
    styles: z.string().trim().max(160).optional().default(""),
    idea: z.string().trim().max(2000).optional().default(""),
    city: z.string().trim().max(80).optional().default(""),
    whenLabel: z.string().trim().max(80).optional().default(""),
    budget: z.string().trim().max(80).optional().default(""),
    orgName: z.string().trim().max(160).optional().default(""),
    orgFormat: z.string().trim().max(120).optional().default(""),
    people: z.string().trim().max(40).optional().default(""),
    flashId: z.string().trim().max(40).optional().default(""),
    sessionFormat: z.string().trim().max(40).optional().default(""),
    lang: z.string().trim().max(8).optional().default("en"),
    hp: z.string().optional().default(""),
    photos: z.array(PhotoSchema).max(MAX_BOOKING_PHOTOS).optional().default([]),
  })
  .transform((data) => {
    const contact = data.contact || data.instagram || data.email;
    return { ...data, contact };
  })
  .refine((data) => data.name.length >= 1 && data.contact.length >= 1, {
    message: "Fill in name and a contact (phone, email or Instagram).",
    path: ["contact"],
  });

export type BookingInput = z.infer<typeof BookingSchema>;

function humanError(err: unknown): Error {
  if (err instanceof z.ZodError) {
    return new Error("Fill in name and a contact (phone, email or Instagram).");
  }
  if (err instanceof Error) return err;
  return new Error("Could not save the request. Open Instagram Direct instead.");
}

export const submitBooking = createServerFn({ method: "POST" })
  .validator((data: unknown) => {
    const parsed = BookingSchema.safeParse(data);
    if (!parsed.success) throw humanError(parsed.error);
    return parsed.data;
  })
  .handler(async ({ data }) => {
    if (data.hp && data.hp.length > 0) {
      return { ok: true as const, skipped: true, delivered: true };
    }

    // Only real JPEGs (the browser re-encodes every photo); anything else is dropped.
    const photos = data.photos
      .map((p) => ({ ...p, bytes: Buffer.from(p.base64, "base64") }))
      .filter((p) => p.bytes[0] === 0xff && p.bytes[1] === 0xd8 && p.bytes[2] === 0xff);
    let skipped = false;
    try {
      const sql = await getSql();
      const [row] = await sql<{ id: number }>`
        insert into bookings (
          kind, name, contact, instagram, email, placement, size, styles, idea,
          city, when_label, budget, org_name, org_format, people, flash_id, lang
        ) values (
          ${data.kind}, ${data.name}, ${data.contact}, ${data.instagram}, ${data.email},
          ${data.placement}, ${data.size}, ${data.styles}, ${data.idea}, ${data.city},
          ${data.whenLabel}, ${data.budget}, ${data.orgName}, ${data.orgFormat},
          ${data.people}, ${data.flashId}, ${data.lang}
        )
        returning id
      `;
      for (const p of photos) {
        await sql`
          insert into booking_photos (booking_id, data, width, height)
          values (${row.id}, ${p.bytes}, ${p.width}, ${p.height})`;
      }
    } catch (err) {
      console.error("[booking] database unavailable, continue via Instagram Direct", err);
      skipped = true;
    }
    let delivered = false;
    try {
      delivered = await notifyNewBooking(data, photos.map((p) => p.bytes));
    } catch (err) {
      console.error("[booking] notify failed", err);
    }

    return { ok: true as const, skipped, delivered };
  });

export function buildTelegramText(data: BookingInput): string {
  const lines =
    data.kind === "org"
      ? [
          "ORG / COLLAB · NAMENLOS",
          "------------",
          `Company: ${data.orgName || data.name}`,
          `Contact: ${data.contact}`,
          `Format: ${data.orgFormat || "-"}`,
          `People: ${data.people || "-"}`,
          `City: ${data.city || "-"}`,
          `When: ${data.whenLabel || "-"}`,
          `Budget: ${data.budget || "-"}`,
          data.photos?.length ? `Photos: ${data.photos.length}` : "",
          "",
          "Brief:",
          data.idea || "-",
        ]
      : [
          "PRIVATE BOOKING · NAMENLOS",
          "------------",
          `Name: ${data.name}`,
          `Contact: ${data.contact}`,
          `IG: ${data.instagram || "-"}`,
          `Place: ${data.placement || "-"}`,
          `Size: ${data.size || "-"}`,
          `Style: ${data.styles || "-"}`,
          `When: ${data.whenLabel || "-"}`,
          `Budget: ${data.budget || "-"}`,
          `Format: ${data.sessionFormat || "-"}`,
          data.flashId ? `Flash: ${data.flashId}` : "",
          data.photos?.length ? `Photos: ${data.photos.length}` : "",
          "",
          "Idea:",
          data.idea || "-",
        ];
  return lines.filter(Boolean).join("\n");
}
