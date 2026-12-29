import { Pool } from "pg";

const pool = new Pool({
  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT),
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
  max: 5,
  connectionTimeoutMillis: 5_000,
});

// Sem este listener, a queda de uma conexão ociosa derrubaria o processo.
pool.on("error", (error) => {
  console.error("Conexão ociosa com o banco foi perdida:", error);
});

export function query(text, values) {
  return pool.query(text, values);
}
