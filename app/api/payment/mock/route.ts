import { isMockMode } from "@/lib/airpay";

export const runtime = "nodejs";

/**
 * LOCAL TESTING ONLY (AIRPAY_MOCK=true and not in production).
 * Shows a fake payment page so you can test success / failure without Airpay keys.
 */
export async function POST(req: Request) {
  if (!isMockMode()) return new Response("Not found", { status: 404 });
  const fd = await req.formData();
  const esc = (v: string) => v.replace(/[^A-Za-z0-9.]/g, "");
  const orderid = esc(String(fd.get("orderid") || ""));
  const amount = esc(String(fd.get("amount") || ""));
  const btn = (status: string, label: string, color: string) => `
    <form method="POST" action="/api/payment/response" style="display:inline">
      <input type="hidden" name="TRANSACTIONID" value="${orderid}">
      <input type="hidden" name="APTRANSACTIONID" value="MOCK${Date.now()}">
      <input type="hidden" name="AMOUNT" value="${amount}">
      <input type="hidden" name="TRANSACTIONSTATUS" value="${status}">
      <input type="hidden" name="MESSAGE" value="${status === "200" ? "Success" : "Failed"}">
      <input type="hidden" name="CHMOD" value="upi">
      <input type="hidden" name="ap_SecureHash" value="mock">
      <button style="padding:12px 20px;border:0;border-radius:10px;color:#fff;background:${color};font-weight:700;cursor:pointer">${label}</button>
    </form>`;
  const html = `<!doctype html><html><body style="font-family:system-ui;display:grid;place-items:center;min-height:100vh;background:#f1f5f9">
    <div style="background:#fff;padding:32px;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.08);text-align:center;max-width:420px">
      <p style="color:#b45309;font-weight:700">TEST MODE – no real payment</p>
      <h2>Mock Airpay</h2><p>Order <b>${orderid}</b><br/>Amount <b>₹${amount}</b></p>
      ${btn("200", "Simulate Success", "#16a34a")} ${btn("400", "Simulate Failure", "#dc2626")}
    </div></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
