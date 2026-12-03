import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

/** A client's booking photo. Private: only the signed-in studio admin may see it. */
async function serve(id: string): Promise<Response> {
  if (!/^\d{1,9}$/.test(id)) return new Response("Not found", { status: 404 });
  const { isAdmin } = await import("@/lib/admin/session.server");
  if (!isAdmin()) return new Response("Not found", { status: 404 });
  try {
    const sql = await getSql();
    const [row] = await sql<{ data: Uint8Array }>`
      select data from booking_photos where id = ${Number(id)}`;
    if (!row) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(row.data), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[booking-photo] unavailable", err);
    return new Response("Unavailable", { status: 503 });
  }
}

export const Route = createFileRoute("/api/booking-photo/$id")({
  server: { handlers: { GET: ({ params }) => serve(params.id) } },
});
