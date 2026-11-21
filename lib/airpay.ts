import crypto from "crypto";
import { site } from "./site";

/**
 * Airpay v3 "Simple Transaction" integration (hosted payment page).
 * Ref: https://docs.airpay.co.in/v3/integration/simple-transaction/
 *
 *  privatekey = sha256(secret + "@" + username + ":|:" + password)
 *  key        = sha256(username + "~:~" + password)
 *  alldata    = buyerEmail + buyerFirstName + buyerLastName + buyerAddress + buyerCity
 *               + buyerState + buyerCountry + amount + orderid + UID
 *  checksum   = sha256(key + "@" + alldata)
 *  response   : ap_SecureHash = crc32(TRANSACTIONID:APTRANSACTIONID:AMOUNT:TRANSACTIONSTATUS:MESSAGE:MERCID:USERNAME)
 *               (UPI adds ":" + CUSTOMERVPA at the end)
 */

const sha256 = (s: string) => crypto.createHash("sha256").update(s, "utf8").digest("hex");

export function isMockMode() {
  return process.env.AIRPAY_MOCK === "true" && process.env.NODE_ENV !== "production";
}

function creds() {
  const mercid = process.env.AIRPAY_MERCHANT_ID || "";
  const username = process.env.AIRPAY_USERNAME || "";
  const password = process.env.AIRPAY_PASSWORD || "";
  const secret = process.env.AIRPAY_SECRET || "";
  if (!isMockMode() && (!mercid || !username || !password || !secret)) {
    throw new Error("Airpay credentials are not configured. Fill AIRPAY_* values in .env");
  }
  return { mercid, username, password, secret };
}

/** User-facing message + HTTP status for an error thrown while starting a payment. */
export function paymentError(err: unknown): { message: string; status: number } {
  if (err instanceof Error && err.message.includes("credentials are not configured")) {
    return {
      message: "Online payment is being activated and will be available shortly. To enrol now, please call +91 95539 55368.",
      status: 503,
    };
  }
  return { message: "Unable to start payment right now. Please try again or call us.", status: 500 };
}

/** Airpay only accepts letters, numbers and spaces in name/address fields. */
export function clean(value: string, max = 50) {
  return (value || "")
    .replace(/[^a-zA-Z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function newOrderId() {
  // Alphanumeric, max 25 chars (Airpay limit)
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ARX${Date.now().toString(36).toUpperCase()}${rand}`.slice(0, 25);
}

export type Buyer = {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
};

export function buildPaymentForm(opts: { orderId: string; amount: number; buyer: Buyer; uid: string }) {
  const { mercid, username, password, secret } = creds();
  const amount = opts.amount.toFixed(2);
  const b = opts.buyer;

  const fields: Record<string, string> = {
    // Airpay requires an email. Students paying via the quick pop-up give only name + mobile,
    // so the institute's support email is sent in that case.
    buyerEmail: (b.email.trim() || site.email).slice(0, 50),
    buyerPhone: b.phone.replace(/[^0-9]/g, "").slice(-10),
    buyerFirstName: clean(b.firstName),
    buyerLastName: clean(b.lastName) || ".",
    buyerAddress: clean(b.address),
    buyerCity: clean(b.city),
    buyerState: clean(b.state),
    buyerCountry: clean(b.country) || "India",
    buyerPinCode: b.pincode.replace(/[^0-9]/g, "").slice(0, 8),
    orderid: opts.orderId,
    amount,
    UID: opts.uid,
    currency: "356",
    isocurrency: "INR",
    mercid,
    kittype: process.env.AIRPAY_KITTYPE || "inline",
  };
  if (fields.buyerLastName === ".") fields.buyerLastName = fields.buyerFirstName;

  if (isMockMode()) {
    return { action: "/api/payment/mock", fields };
  }

  const privatekey = sha256(`${secret}@${username}:|:${password}`);
  const key = sha256(`${username}~:~${password}`);
  let alldata =
    fields.buyerEmail +
    fields.buyerFirstName +
    fields.buyerLastName +
    fields.buyerAddress +
    fields.buyerCity +
    fields.buyerState +
    fields.buyerCountry +
    fields.amount +
    fields.orderid +
    fields.UID;
  if (process.env.AIRPAY_CHECKSUM_APPEND_DATE === "true") {
    alldata += new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD
  }
  fields.privatekey = privatekey;
  fields.checksum = sha256(`${key}@${alldata}`);

  return {
    action: process.env.AIRPAY_PAY_URL || "https://payments.airpay.co.in/pay/index.php",
    fields,
  };
}

// CRC32 (unsigned) – same as PHP sprintf("%u", crc32($str))
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(str: string) {
  const buf = Buffer.from(str, "utf8");
  let crc = 0xffffffff;
  for (const byte of buf) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return ((crc ^ 0xffffffff) >>> 0).toString();
}

export type AirpayResponse = {
  TRANSACTIONID: string;
  APTRANSACTIONID: string;
  AMOUNT: string;
  TRANSACTIONSTATUS: string;
  MESSAGE: string;
  ap_SecureHash: string;
  CHMOD?: string;
  CUSTOMERVPA?: string;
  [k: string]: string | undefined;
};

export function verifyResponse(r: AirpayResponse) {
  const { mercid, username } = creds();
  if (isMockMode()) return true;
  let data = [r.TRANSACTIONID, r.APTRANSACTIONID, r.AMOUNT, r.TRANSACTIONSTATUS, r.MESSAGE, mercid, username].join(":");
  if ((r.CHMOD || "").toLowerCase() === "upi" && r.CUSTOMERVPA) data += `:${r.CUSTOMERVPA}`;
  return crc32(data) === String(r.ap_SecureHash).trim();
}

/** Airpay status codes: 200 = success, 211 = processing/pending, others = failed. */
export function mapStatus(code: string) {
  if (code === "200") return "SUCCESS" as const;
  if (code === "211") return "PENDING" as const;
  return "FAILED" as const;
}
