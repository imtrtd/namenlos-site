import { SITE } from "@/lib/site";
import type { BookingInput } from "@/lib/booking";
import { buildTelegramText } from "@/lib/booking";

function env(name: string): string | undefined {
  if (typeof process === "undefined") return undefined;
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

async function sendTelegram(text: string): Promise<boolean> {
  const token = env("TELEGRAM_BOT_TOKEN");
  const chatId = env("TELEGRAM_CHAT_ID");
  if (!token || !chatId) return false;

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: `${text}\n\n${SITE.url}/book`,
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`telegram ${res.status} ${body.slice(0, 240)}`);
  }
  return true;
}

/** The client's photos, after the text message: one photo, or an album of several. */
async function sendTelegramPhotos(photos: Uint8Array[]): Promise<void> {
  const token = env("TELEGRAM_BOT_TOKEN");
  const chatId = env("TELEGRAM_CHAT_ID");
  if (!token || !chatId || photos.length === 0) return;
  const jpeg = (bytes: Uint8Array) => new Blob([new Uint8Array(bytes)], { type: "image/jpeg" });
  const form = new FormData();
  form.append("chat_id", chatId);
  let method = "sendPhoto";
  if (photos.length === 1) {
    form.append("photo", jpeg(photos[0]), "photo.jpg");
  } else {
    method = "sendMediaGroup";
    form.append("media", JSON.stringify(photos.map((_, i) => ({ type: "photo", media: `attach://p${i}` }))));
    photos.forEach((bytes, i) => form.append(`p${i}`, jpeg(bytes), `photo-${i + 1}.jpg`));
  }
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: "POST", body: form });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`telegram photos ${res.status} ${body.slice(0, 240)}`);
  }
}

async function sendEmail(text: string): Promise<boolean> {
  const key = env("RESEND_API_KEY");
  const to = env("BOOKING_NOTIFY_EMAIL");
  if (!key || !to) return false;

  const from = env("BOOKING_NOTIFY_FROM") || "NAMENLOS <bookings@namenlos.tattoo>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: to.split(",").map((s) => s.trim()).filter(Boolean),
      subject: "New booking · NAMENLOS",
      text,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`resend ${res.status} ${body.slice(0, 240)}`);
  }
  return true;
}

async function sendWebhook(data: BookingInput, text: string): Promise<boolean> {
  const url = env("BOOKING_WEBHOOK_URL");
  if (!url) return false;

  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      source: "namenlos.tattoo",
      kind: data.kind,
      name: data.name,
      contact: data.contact,
      instagram: data.instagram,
      text,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`webhook ${res.status} ${body.slice(0, 240)}`);
  }
  return true;
}

/** Fire-and-forget studio alerts. Never throw to the booking form. */
export async function notifyNewBooking(data: BookingInput, photos: Uint8Array[] = []): Promise<boolean> {
  const text = buildTelegramText(data);
  const telegram = sendTelegram(text).then(async (sent) => {
    if (sent) await sendTelegramPhotos(photos).catch((err) => console.error("[notify] photos", err));
    return sent;
  });
  const jobs = [telegram, sendEmail(text), sendWebhook(data, text)];
  const results = await Promise.allSettled(jobs);
  const sent = results.filter((r) => r.status === "fulfilled" && r.value).length;
  if (sent === 0) {
    console.warn("[notify] no channel configured (TELEGRAM_BOT_TOKEN / RESEND_API_KEY / BOOKING_WEBHOOK_URL)");
  }
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("[notify] failed", result.reason);
    }
  }
  return sent > 0;
}
