import pool from "@/lib/db";

const mandatoryRules = {
  1: [1],
  2: [5],
  3: [1, 4],
};

const providerPools = {
  1: [2, 3, 4],
  2: [6, 7, 8],
  3: [2, 3, 5, 6, 7, 8],
};

export async function POST(request) {
  const client = await pool.connect();

  try {
    const body = await request.json();
    const { name, phone, city, service_id, description } = body;

    await client.query("BEGIN");

    const leadResult = await client.query(
      `INSERT INTO leads (name, phone, city, service_id, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, phone, city, service_id, description]
    );

    const lead = leadResult.rows[0];

    const mandatoryProviders = mandatoryRules[service_id] || [];
    const poolProviders = providerPools[service_id] || [];
    const selectedProviders = [];

    for (const providerId of mandatoryProviders) {
      const providerResult = await client.query(
        `SELECT * FROM providers 
         WHERE id = $1 AND remaining_quota > 0
         FOR UPDATE`,
        [providerId]
      );

      if (providerResult.rows.length === 0) {
        throw new Error(`Mandatory provider ${providerId} has no quota`);
      }

      selectedProviders.push(providerId);
    }

    const stateResult = await client.query(
      `SELECT * FROM allocation_state 
       WHERE service_id = $1 
       FOR UPDATE`,
      [service_id]
    );

    let lastIndex = stateResult.rows[0].last_index;
    let attempts = 0;

    while (selectedProviders.length < 3 && attempts < poolProviders.length * 2) {
      const providerId = poolProviders[lastIndex % poolProviders.length];

      lastIndex++;
      attempts++;

      if (selectedProviders.includes(providerId)) {
        continue;
      }

      const providerResult = await client.query(
        `SELECT * FROM providers 
         WHERE id = $1 AND remaining_quota > 0
         FOR UPDATE`,
        [providerId]
      );

      if (providerResult.rows.length > 0) {
        selectedProviders.push(providerId);
      }
    }

    if (selectedProviders.length !== 3) {
      throw new Error("Not enough providers with quota available");
    }

    await client.query(
      `UPDATE allocation_state 
       SET last_index = $1 
       WHERE service_id = $2`,
      [lastIndex % poolProviders.length, service_id]
    );

    for (const providerId of selectedProviders) {
      await client.query(
        `INSERT INTO lead_assignments (lead_id, provider_id)
         VALUES ($1, $2)`,
        [lead.id, providerId]
      );

      await client.query(
        `UPDATE providers 
         SET remaining_quota = remaining_quota - 1,
             leads_received = leads_received + 1
         WHERE id = $1`,
        [providerId]
      );
    }

    await client.query("COMMIT");

    return Response.json({
      success: true,
      message: "Lead created and assigned successfully",
      lead,
      assignedProviders: selectedProviders,
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return Response.json(
        {
          success: false,
          message: "This phone number already submitted this service",
        },
        { status: 400 }
      );
    }

    return Response.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}