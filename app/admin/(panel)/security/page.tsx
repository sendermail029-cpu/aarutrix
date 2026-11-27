import { query } from "@/lib/db";
import { adminEmails, adminPasswordEnabled } from "@/lib/auth";
import { googleConfigured } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

type Row = { id: number; email: string; method: string; ip: string; user_agent: string; created_at: Date };

/** A short readable device name from the browser's user-agent string. */
function device(ua: string) {
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "Unknown";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  return `${br} on ${os}`;
}

export default async function SecurityPage() {
  const rows = await query<Row>("SELECT id, email, method, ip, user_agent, created_at FROM admin_logins ORDER BY created_at DESC LIMIT 100").catch(() => [] as Row[]);
  const admins = adminEmails();
  const passwordOn = adminPasswordEnabled();

  return (
    <div>
      <h1 className="text-2xl">Security</h1>
      <p className="text-sm text-slate-500">Who can open this admin panel, and every admin login.</p>

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-slate-500">Admin accounts</p>
          <ul className="mt-2 space-y-1 text-sm font-semibold text-slate-900">
            {admins.map((e) => <li key={e} className="truncate">{e}</li>)}
          </ul>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500">Google sign-in</p>
          <p className={`mt-2 text-lg font-bold ${googleConfigured() ? "text-green-700" : "text-amber-700"}`}>{googleConfigured() ? "On" : "Not set up"}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-slate-500">Password login</p>
          <p className={`mt-2 text-lg font-bold ${passwordOn ? "text-amber-700" : "text-green-700"}`}>{passwordOn ? "On" : "Off (Google only)"}</p>
          {passwordOn && <p className="mt-1 text-xs text-slate-500">For the strongest security, sign in only with Google and turn password login off.</p>}
        </div>
      </div>

      <h2 className="mt-8 text-lg">Login history</h2>
      <p className="text-sm text-slate-500">Last 100 admin logins. If you see a login you don&apos;t recognise, contact your developer immediately.</p>
      <div className="card mt-3 overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr><th className="p-3">Date &amp; time</th><th className="p-3">Admin email</th><th className="p-3">Method</th><th className="p-3">Device</th><th className="p-3">IP address</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap p-3 text-slate-600">{new Date(r.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</td>
                <td className="p-3 font-medium text-slate-900">{r.email}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${r.method === "google" ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-800"}`}>
                    {r.method === "google" ? "Google" : "Password"}
                  </span>
                </td>
                <td className="p-3 text-slate-600">{device(r.user_agent)}</td>
                <td className="p-3 font-mono text-xs text-slate-500">{r.ip || "—"}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-8 text-center text-slate-500">No admin logins recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
