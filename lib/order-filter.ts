/** Shared filter for the admin Payments page and its CSV export. */
export const ORDER_STATUSES = ["ALL", "SUCCESS", "PENDING", "FAILED"] as const;

const isDate = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);

export function buildOrderFilter(sp: { status?: string; q?: string; from?: string; to?: string }) {
  const status = ORDER_STATUSES.includes(sp.status as (typeof ORDER_STATUSES)[number]) ? sp.status! : "ALL";
  const q = (sp.q || "").trim().slice(0, 60);
  const from = isDate(sp.from) ? sp.from! : "";
  const to = isDate(sp.to) ? sp.to! : "";

  const where: string[] = [];
  const params: unknown[] = [];
  if (status !== "ALL") { where.push("status = ?"); params.push(status); }
  if (q) {
    where.push("(order_id LIKE ? OR enrollment_id LIKE ? OR phone LIKE ? OR email LIKE ? OR first_name LIKE ? OR last_name LIKE ?)");
    params.push(...Array(6).fill(`%${q}%`));
  }
  if (from) { where.push("created_at >= ?"); params.push(`${from} 00:00:00`); }
  if (to) { where.push("created_at <= ?"); params.push(`${to} 23:59:59`); }
  return { status, q, from, to, where, params };
}
