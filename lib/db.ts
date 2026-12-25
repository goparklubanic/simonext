import { neon } from "@neondatabase/serverless";

/**
 * Klien Neon (server-only). DATABASE_URL diambil dari .env.local
 * (sumber: docs/dbconnection.txt). Jangan import dari komponen klien.
 */
const sql = neon(process.env.DATABASE_URL!);

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
}

/** Query dengan retry singkat untuk cold-start/timeout jaringan Neon. */
export async function query<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const rows = (await sql.query(text, params)) as T[];
      return rows;
    } catch (err) {
      lastError = err;
      if (attempt < 3) await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
  throw lastError;
}

export async function queryOne<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
