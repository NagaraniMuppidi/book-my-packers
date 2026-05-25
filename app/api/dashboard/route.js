import pool from "@/lib/db";

export async function GET() {
  try {
    const providersResult = await pool.query(`
      SELECT * FROM providers ORDER BY id
    `);

    const providers = [];

    for (const provider of providersResult.rows) {
      const leadsResult = await pool.query(
        `
        SELECT 
          leads.id,
          leads.name,
          leads.phone,
          leads.city,
          services.name AS service_name,
          leads.created_at
        FROM lead_assignments
        JOIN leads ON lead_assignments.lead_id = leads.id
        JOIN services ON leads.service_id = services.id
        WHERE lead_assignments.provider_id = $1
        ORDER BY leads.created_at DESC
        `,
        [provider.id]
      );

      providers.push({
        ...provider,
        leads: leadsResult.rows,
      });
    }

    return Response.json({
      success: true,
      providers,
    });
  } catch (error) {
    return Response.json({
      success: false,
      message: error.message,
    });
  }
}