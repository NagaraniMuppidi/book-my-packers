import pool from "@/lib/db";

export async function GET() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) NOT NULL UNIQUE
      );

      CREATE TABLE IF NOT EXISTS providers (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        monthly_quota INT NOT NULL DEFAULT 10,
        remaining_quota INT NOT NULL DEFAULT 10,
        leads_received INT NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(20) NOT NULL,
        city VARCHAR(100) NOT NULL,
        service_id INT REFERENCES services(id),
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(phone, service_id)
      );

      CREATE TABLE IF NOT EXISTS lead_assignments (
        id SERIAL PRIMARY KEY,
        lead_id INT REFERENCES leads(id),
        provider_id INT REFERENCES providers(id),
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(lead_id, provider_id)
      );

      CREATE TABLE IF NOT EXISTS allocation_state (
        service_id INT PRIMARY KEY REFERENCES services(id),
        last_index INT NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS webhook_events (
        id SERIAL PRIMARY KEY,
        event_key VARCHAR(100) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    await pool.query(`
      INSERT INTO services (id, name)
      VALUES 
      (1, 'Service 1'),
      (2, 'Service 2'),
      (3, 'Service 3')
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO providers (id, name, monthly_quota, remaining_quota, leads_received)
      VALUES 
      (1, 'Provider 1', 10, 10, 0),
      (2, 'Provider 2', 10, 10, 0),
      (3, 'Provider 3', 10, 10, 0),
      (4, 'Provider 4', 10, 10, 0),
      (5, 'Provider 5', 10, 10, 0),
      (6, 'Provider 6', 10, 10, 0),
      (7, 'Provider 7', 10, 10, 0),
      (8, 'Provider 8', 10, 10, 0)
      ON CONFLICT (id) DO NOTHING;

      INSERT INTO allocation_state (service_id, last_index)
      VALUES 
      (1, 0),
      (2, 0),
      (3, 0)
      ON CONFLICT (service_id) DO NOTHING;
    `);

    return Response.json({
      success: true,
      message: "Database tables created and seed data inserted",
    });
  } catch (error) {
    return Response.json({
      success: false,
      error: error.message,
    });
  }
}