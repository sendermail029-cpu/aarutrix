import mysql, { type Pool, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";

declare global {
  // eslint-disable-next-line no-var
  var __aarutrixPool: Pool | undefined;
}

// Serverless hosts (Vercel / Netlify) run many small instances: keep each one's pool small.
const serverless = Boolean(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

function createPool() {
  return mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Cloud databases (TiDB Cloud, Aiven, …) require an encrypted connection: set DB_SSL=true
    ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
    waitForConnections: true,
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || (serverless ? 3 : 10)),
    maxIdle: serverless ? 1 : 10,
    idleTimeout: 60000,
    enableKeepAlive: true,
    decimalNumbers: true,
    timezone: "+05:30",
  });
}

export const pool: Pool = global.__aarutrixPool ?? createPool();
if (process.env.NODE_ENV !== "production") global.__aarutrixPool = pool;

export async function query<T = RowDataPacket>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await pool.query<RowDataPacket[]>(sql, params);
  return rows as unknown as T[];
}

export async function execute(sql: string, params: unknown[] = []): Promise<ResultSetHeader> {
  const [result] = await pool.execute<ResultSetHeader>(sql, params as (string | number | null)[]);
  return result;
}
