import "server-only";

import path from "node:path";

/*
 * Database
 * --------
 * - Live (Vercel): Neon Postgres. Set DATABASE_URL (the Neon integration in
 *   Vercel adds it automatically).
 * - Local development without DATABASE_URL: an embedded Postgres (PGlite)
 *   saved in the .data folder, so nothing local ever touches the live data.
 *
 * Both run the same SQL.
 */

type Row = Record<string, unknown>;
type Runner = (text: string, params?: unknown[]) => Promise<Row[]>;

// Kept on globalThis so every part of the app shares one connection
// (important locally, where the embedded database allows one opener).
const store = globalThis as unknown as {
  __epsRunner?: Promise<Runner> | null;
  __epsReady?: Promise<void> | null;
};

async function createRunner(): Promise<Runner> {
  const url = process.env.DATABASE_URL;

  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    return async (text, params = []) =>
      (await sql.query(text, params)) as Row[];
  }

  if (process.env.VERCEL) {
    throw new Error(
      "DATABASE_URL is not set. Connect a Neon database to this project in Vercel."
    );
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdir } = await import("node:fs/promises");
  const dir = path.join(process.cwd(), ".data", "pglite");
  await mkdir(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.waitReady;
  return async (text, params = []) =>
    (await db.query<Row>(text, params)).rows;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (
     site TEXT PRIMARY KEY,
     data JSONB NOT NULL,
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS pages (
     id TEXT PRIMARY KEY,
     kind TEXT NOT NULL,
     county TEXT NOT NULL DEFAULT '',
     slug TEXT NOT NULL DEFAULT '',
     path TEXT NOT NULL UNIQUE,
     draft JSONB NOT NULL,
     live JSONB,
     live_path TEXT,
     published BOOLEAN NOT NULL DEFAULT false,
     needs_review BOOLEAN NOT NULL DEFAULT false,
     position INTEGER NOT NULL DEFAULT 0,
     updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     published_at TIMESTAMPTZ
   )`,
  `CREATE TABLE IF NOT EXISTS redirects (
     from_path TEXT PRIMARY KEY,
     to_path TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS jobs (
     id TEXT PRIMARY KEY,
     data JSONB NOT NULL,
     position INTEGER NOT NULL DEFAULT 0
   )`,
  `CREATE TABLE IF NOT EXISTS enquiries (
     id SERIAL PRIMARY KEY,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     name TEXT NOT NULL,
     phone TEXT NOT NULL DEFAULT '',
     email TEXT NOT NULL DEFAULT '',
     postcode TEXT NOT NULL DEFAULT '',
     message TEXT NOT NULL DEFAULT '',
     page TEXT NOT NULL DEFAULT '',
     read BOOLEAN NOT NULL DEFAULT false,
     emailed BOOLEAN NOT NULL DEFAULT false
   )`,
];


async function ensureReady(run: Runner) {
  for (const statement of SCHEMA) await run(statement);
  const { seedIfEmpty } = await import("./seed");
  await seedIfEmpty(run);
}

/** Run one SQL statement with $1, $2… parameters. */
export async function query<T = Row>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  if (!store.__epsRunner) {
    store.__epsRunner = createRunner().catch((error) => {
      store.__epsRunner = null;
      throw error;
    });
  }
  const run = await store.__epsRunner;
  if (!store.__epsReady) {
    store.__epsReady = ensureReady(run).catch((error) => {
      store.__epsReady = null;
      throw error;
    });
  }
  await store.__epsReady;
  return (await run(text, params)) as T[];
}

export type { Runner };
