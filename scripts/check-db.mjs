// Checks the connection to the database in .env.production.local (or env vars) and creates the database if missing.
// Usage: node scripts/check-db.mjs   — never prints the password.
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ path: ".env.production.local" });
const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DB_SSL } = process.env;

const conn = await mysql.createConnection({
  host: DB_HOST,
  port: Number(DB_PORT || 3306),
  user: DB_USER,
  password: DB_PASSWORD,
  ssl: DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  connectTimeout: 20000,
});
const [[v]] = await conn.query("SELECT VERSION() AS version");
console.log("✔ Connected to", DB_HOST, "— server", v.version);
const [dbs] = await conn.query("SHOW DATABASES");
const names = dbs.map((d) => d.Database);
console.log("Databases:", names.join(", "));
if (!names.some((n) => n.toLowerCase() === String(DB_NAME).toLowerCase())) {
  await conn.query(`CREATE DATABASE \`${DB_NAME}\``);
  console.log(`✔ Created database ${DB_NAME}`);
} else {
  console.log(`✔ Database ${DB_NAME} exists`);
}
await conn.end();
