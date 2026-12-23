// Boots a throwaway real Postgres, then applies the Supabase shim, migrations and seed.
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import { readFileSync, readdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function startDb(port = 54399) {
  const dir = mkdtempSync(join(tmpdir(), "amae-pg-"));
  const server = new EmbeddedPostgres({
    databaseDir: dir, user: "postgres", password: "postgres", port, persistent: false,
    initdbFlags: ["--encoding=UTF8", "--locale=C"], onLog: () => {}, onError: () => {},
  });
  await server.initialise();
  await server.start();
  const connection = { host: "127.0.0.1", port, user: "postgres", password: "postgres", database: "postgres" };
  const pool = new pg.Pool({ ...connection, max: 30 });
  const sql = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  await pool.query(sql("./supabase-shim.sql"));
  const migrations = new URL("../supabase/migrations/", import.meta.url);
  for (const f of readdirSync(migrations).sort()) await pool.query(readFileSync(new URL(f, migrations), "utf8"));
  await pool.query(sql("../supabase/seed.sql"));
  return {
    pool,
    async stop() {
      await pool.end();
      await server.stop();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
