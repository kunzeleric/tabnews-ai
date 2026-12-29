import pg from "pg";
import { expect, inject, test } from "vitest";

const url = `${inject("baseUrl")}/api/v1/status`;

// Conexões próprias do teste, para comparar a resposta com o banco de verdade.
async function withDatabaseClients(count, callback) {
  const clients = Array.from(
    { length: count },
    () =>
      new pg.Client({
        host: process.env.POSTGRES_HOST,
        port: Number(process.env.POSTGRES_PORT),
        user: process.env.POSTGRES_USER,
        password: process.env.POSTGRES_PASSWORD,
        database: process.env.POSTGRES_DB,
      }),
  );

  try {
    await Promise.all(clients.map((client) => client.connect()));
    return await callback(clients);
  } finally {
    await Promise.all(clients.map((client) => client.end()));
  }
}

test("GET /api/v1/status retorna a data e a hora atuais", async () => {
  const before = Date.now();
  const response = await fetch(url);
  const after = Date.now();

  expect(response.status).toBe(200);

  const { updated_at } = await response.json();
  expect(new Date(updated_at).toISOString()).toBe(updated_at);
  expect(Date.parse(updated_at)).toBeGreaterThanOrEqual(before);
  expect(Date.parse(updated_at)).toBeLessThanOrEqual(after);
});

test("GET /api/v1/status retorna os dados reais do banco", async () => {
  const ownConnections = 3;

  await withDatabaseClients(ownConnections, async ([client]) => {
    const response = await fetch(url);
    expect(response.status).toBe(200);

    const { database } = (await response.json()).dependencies;
    const version = await client.query("SHOW server_version");
    const maxConnections = await client.query("SHOW max_connections");

    expect(database.version).toBe(version.rows[0].server_version.split(" ")[0]);
    expect(database.max_connections).toBe(
      Number(maxConnections.rows[0].max_connections),
    );

    // As conexões do teste mais, no mínimo, a do próprio servidor.
    expect(database.opened_connections).toBeGreaterThan(ownConnections);
    expect(database.opened_connections).toBeLessThanOrEqual(
      database.max_connections,
    );
  });
});

test("GET /api/v1/status responde à requisição", async () => {
  await fetch(url);
});
