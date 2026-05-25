import pool from "@/lib/db";

export async function POST(request) {
  const client = await pool.connect();

  try {
    const body = await request.json();
    const { event_key } = body;

    await client.query("BEGIN");

    const existingEvent = await client.query(
      `SELECT * FROM webhook_events WHERE event_key = $1`,
      [event_key]
    );

    if (existingEvent.rows.length > 0) {
      await client.query("ROLLBACK");

      return Response.json({
        success: true,
        message: "Webhook already processed (idempotent)",
      });
    }

    await client.query(
      `INSERT INTO webhook_events (event_key)
       VALUES ($1)`,
      [event_key]
    );

    await client.query(`
      UPDATE providers
      SET remaining_quota = 10,
          leads_received = 0
    `);

    await client.query("COMMIT");

    return Response.json({
      success: true,
      message: "Provider quotas reset successfully",
    });
  } catch (error) {
    await client.query("ROLLBACK");

    return Response.json({
      success: false,
      message: error.message,
    });
  } finally {
    client.release();
  }
}