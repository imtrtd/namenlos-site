import { createFileRoute } from "@tanstack/react-router";
import { getSql } from "@/lib/db";

async function serve(id: string): Promise<Response> {
  if (!/^\d{1,9}$/.test(id)) return new Response("Not found", { status: 404 });
  try {
    const sql = await getSql();
    const [row] = await sql<{ data: Uint8Array }>`
      select data from design_images where id = ${Number(id)}`;
    if (!row) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(row.data), {
      headers: {
        "Content-Type": "image/jpeg",
        // A replaced picture gets a new id, so the old address can be cached for long.
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[design-image] unavailable", err);
    return new Response("Unavailable", { status: 503 });
  }
}

export const Route = createFileRoute("/api/design-image/$id")({
  server: { handlers: { GET: ({ params }) => serve(params.id) } },
});
