import { query } from "../../../../infra/database";

// O status precisa ser lido a cada requisição, nunca gerado no build.
export const dynamic = "force-dynamic";

const DATABASE_STATUS_QUERY = `
  SELECT
    split_part(current_setting('server_version'), ' ', 1) AS version,
    current_setting('max_connections')::int AS max_connections,
    (
      SELECT count(*)::int
      FROM pg_stat_activity
      WHERE datname = current_database()
    ) AS opened_connections
`;

export async function GET() {
  try {
    const { rows } = await query(DATABASE_STATUS_QUERY);

    return Response.json({
      updated_at: new Date().toISOString(),
      dependencies: { database: rows[0] },
    });
  } catch (error) {
    console.error("Falha ao consultar o status do banco:", error);

    return Response.json(
      { error: "Não foi possível consultar o banco de dados." },
      { status: 503 },
    );
  }
}
