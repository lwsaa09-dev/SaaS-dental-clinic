export const dynamic = "force-dynamic";

/**
 * Health endpoint. The dashboard itself persists data client-side, so the database
 * is optional: when DATABASE_URL is absent (e.g. a fresh Vercel deploy) we still
 * report healthy. When it is configured, we verify connectivity.
 */
export async function GET() {
  if (!process.env.DATABASE_URL) {
    return Response.json({ ok: true, database: "not-configured" });
  }
  try {
    const { db } = await import("@/db");
    const { sql } = await import("drizzle-orm");
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, database: "connected" });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
