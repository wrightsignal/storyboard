/**
 * Apply every SQL migration in `supabase/migrations/` to a Postgres database.
 *
 * Usage:
 *   npm run db:push
 *
 * Requires:
 *   SUPABASE_DB_URL — full Postgres connection string, e.g.
 *     postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres
 *   (Find this in Supabase Studio -> Project Settings -> Database -> Connection string -> "Transaction" pooler)
 *
 * Each migration runs inside a transaction; the script tracks applied migrations
 * in a `_storyboard_migrations` table so re-running is safe.
 */
import { config as loadEnv } from "dotenv";
import path from "node:path";
import fs from "node:fs/promises";
import { Client } from "pg";

loadEnv({ path: path.resolve(process.cwd(), ".env.local") });
loadEnv();

function abort(message: string): never {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

const dbUrl = process.env.SUPABASE_DB_URL;
if (!dbUrl) {
  abort(
    "Missing SUPABASE_DB_URL. Add it to .env.local using your Supabase pooler connection string."
  );
}

async function main() {
  const migrationsDir = path.resolve(process.cwd(), "supabase/migrations");
  const files = (await fs.readdir(migrationsDir))
    .filter((f) => f.endsWith(".sql"))
    .sort();

  if (files.length === 0) {
    console.log("No migrations found.");
    return;
  }

  const client = new Client({
    connectionString: dbUrl,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();

  try {
    await client.query(`
      create table if not exists public._storyboard_migrations (
        filename text primary key,
        applied_at timestamptz not null default now()
      );
    `);

    const applied = new Set(
      (
        await client.query<{ filename: string }>(
          "select filename from public._storyboard_migrations"
        )
      ).rows.map((r) => r.filename)
    );

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`= ${file} (already applied)`);
        continue;
      }

      const sql = await fs.readFile(path.join(migrationsDir, file), "utf8");
      console.log(`+ ${file}`);
      await client.query("begin");
      try {
        await client.query(sql);
        await client.query(
          "insert into public._storyboard_migrations (filename) values ($1)",
          [file]
        );
        await client.query("commit");
      } catch (err) {
        await client.query("rollback");
        throw err;
      }
    }

    console.log("\n✓ Migrations applied.\n");
  } finally {
    await client.end();
  }
}

main().catch((err) => abort(err instanceof Error ? err.message : String(err)));
