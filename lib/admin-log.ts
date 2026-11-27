import { execute } from "./db";

/** Records an admin login (shown in Admin -> Security). Never blocks the login if logging fails. */
export async function logAdminLogin(email: string, method: "google" | "password", req: Request) {
  try {
    const ip = (req.headers.get("x-nf-client-connection-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "").trim().slice(0, 64);
    const ua = (req.headers.get("user-agent") || "").slice(0, 300);
    await execute("INSERT INTO admin_logins (email, method, ip, user_agent) VALUES (?,?,?,?)", [email, method, ip, ua]);
  } catch (e) {
    console.error("admin login log", e);
  }
}
