import { NextResponse } from "next/server";
import { execute, query } from "@/lib/db";
import { mapStatus, verifyResponse, type AirpayResponse } from "@/lib/airpay";

export const runtime = "nodejs";

/**
 * Airpay posts the transaction result here (form-urlencoded).
 * Configure this URL in the Airpay merchant panel as the Return / Success / Failure URL:
 *    https://YOUR-DOMAIN/api/payment/response
 */
export async function POST(req: Request) {
  const base = new URL(req.url).origin;
  let orderId = "";
  try {
    const fd = await req.formData();
    const r = Object.fromEntries(Array.from(fd.entries()).map(([k, v]) => [k, String(v).trim()])) as AirpayResponse;
    orderId = (r.TRANSACTIONID || "").slice(0, 25);

    const [order] = await query<{ order_id: string; amount: number; status: string }>(
      "SELECT order_id, amount, status FROM orders WHERE order_id = ? LIMIT 1",
      [orderId]
    );
    if (!order) return NextResponse.redirect(`${base}/payment/status?error=order`, 303);

    const hashOk = verifyResponse(r);
    const amountOk = Math.abs(Number(r.AMOUNT) - Number(order.amount)) < 0.01;
    let status = mapStatus(r.TRANSACTIONSTATUS);
    let message = r.MESSAGE || "";
    if (!hashOk || !amountOk) {
      status = "FAILED";
      message = !hashOk ? "Security verification failed" : "Amount mismatch";
    }

    // Never downgrade an order that is already marked successful.
    if (order.status !== "SUCCESS") {
      await execute(
        `UPDATE orders SET status = ?, ap_transaction_id = ?, payment_mode = ?, gateway_message = ?, gateway_response = ? WHERE order_id = ?`,
        [status, r.APTRANSACTIONID || null, r.CHMOD || null, message.slice(0, 255), JSON.stringify(r).slice(0, 60000), orderId]
      );
    }
    return NextResponse.redirect(`${base}/payment/status?order=${encodeURIComponent(orderId)}`, 303);
  } catch (e) {
    console.error("payment/response", e);
    return NextResponse.redirect(`${base}/payment/status?order=${encodeURIComponent(orderId)}&error=1`, 303);
  }
}

// If a user refreshes / lands here with GET, send them to the status page.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const order = url.searchParams.get("TRANSACTIONID") || url.searchParams.get("order") || "";
  return NextResponse.redirect(`${url.origin}/payment/status${order ? `?order=${encodeURIComponent(order)}` : ""}`, 303);
}
