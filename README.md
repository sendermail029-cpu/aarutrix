# Aarutrix Digital Solutions and Services – Website

Next.js 15 (App Router) + Tailwind CSS + MySQL, with an admin panel for courses and **Airpay** payment gateway integration.

## What's included

| Area | Pages / features |
|---|---|
| Public site | Home, Courses (filter by category), Course detail (syllabus, highlights, fee), About Us, **Contact Us** (separate page: both offices, phones, email, WhatsApp, enquiry form, Google Maps) |
| Enrolment & payment | `/enroll/[course]` → student details → Airpay hosted payment page → `/payment/status` |
| Policy pages (needed for Airpay approval) | `/terms-and-conditions`, `/privacy-policy`, `/refund-policy`, `/delivery-policy` (linked in footer + enrol form) |
| Admin panel `/admin` | Login, dashboard (revenue, paid enrolments), **courses: create / edit / delete / publish / feature / sort**, image upload, payments list with search & filters, contact enquiries |
| SEO | Per-page titles/descriptions, `sitemap.xml`, `robots.txt` |

All company details (address, phones, email, hours) live in **`lib/site.ts`**. Edit them there once and they update everywhere, including the policy pages.

## 1. Local setup

```bash
npm install
cp .env.example .env.local        # fill DB + admin values
# create an empty MySQL database first, e.g.  CREATE DATABASE aarutrix;
npm run db:setup                  # creates tables + 6 sample courses
npm run dev                       # http://localhost:3000   admin: /admin
```

**Test payments without Airpay keys:** set `AIRPAY_MOCK=true` in `.env.local` and use `npm run dev`. You get a fake payment page with "Simulate Success / Failure" buttons. Mock mode is automatically disabled in production builds.

## 2. Deploy (VPS / Hostinger / cPanel Node.js app)

```bash
npm ci
npm run build
npm run db:setup -- --no-seed     # tables only on production
PORT=3000 npm start               # keep running with pm2: pm2 start npm --name aarutrix -- start
```

* Put the site behind Nginx/Apache with **HTTPS (SSL is mandatory for Airpay)**.
* Use a strong `ADMIN_PASSWORD` and a random `AUTH_SECRET` (`openssl rand -hex 32`).
* Course images uploaded from admin are stored **in the database** (`uploads` table), so back up the database.

## 2A. Free deployment: Vercel (or Netlify) + TiDB Cloud Serverless

Everything below is free. Course images are stored in the database, so no file storage service is needed.

> **Note:** Vercel's free *Hobby* plan is for non-commercial use. A site that takes payments is commercial, so Vercel may ask you to
> upgrade to Pro. **Netlify's free plan allows commercial use** and runs this project the same way (steps 3–5 are identical).

**1. Create the free database (TiDB Cloud Serverless, MySQL-compatible)**
1. Sign up at <https://tidbcloud.com> → *Create Cluster* → **Serverless** → region **Singapore (ap-southeast-1)** (Mumbai is not offered on the free plan).
2. Open the cluster → **Connect** → choose *General* → note **Host, Port (4000), User, Password**.
3. In the SQL editor run: `CREATE DATABASE aarutrix;`

**2. Create the tables and the 4 programmes (run once, from your PC)**

Make a file `.env.production.local` in this folder (it is git-ignored) with the TiDB values, then run setup against it:
```bash
# .env.production.local
DB_HOST=gateway01.ap-southeast-1.prod.aws.tidbcloud.com
DB_PORT=4000
DB_USER=xxxxxxxx.root
DB_PASSWORD=xxxxxxxx
DB_NAME=aarutrix
DB_SSL=true
```
```bash
# Windows PowerShell
Get-Content .env.production.local | ForEach-Object { if ($_ -match '^(\w+)=(.*)$') { Set-Item "env:$($Matches[1])" $Matches[2] } }
npm run db:setup
```

**3. Put the code on GitHub** (private repository) — `.env.local` is git-ignored, so passwords are not uploaded.

**4. Deploy**
* **Vercel:** <https://vercel.com> → *Add New Project* → import the GitHub repo (`sendermail029-cpu/aarutrix`) → Framework: Next.js (detected automatically) → **Settings → Functions → Region: Singapore (sin1)**.
* **Netlify:** <https://netlify.com> → *Add new site* → import from GitHub (Next.js is detected automatically).

Add these **Environment Variables** in the host's settings before the first deploy:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.com` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | from TiDB |
| `DB_SSL` | `true` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | your own login (strong password) |
| `AUTH_SECRET` | long random string (`openssl rand -hex 32`) |
| `AIRPAY_MERCHANT_ID`, `AIRPAY_USERNAME`, `AIRPAY_PASSWORD`, `AIRPAY_SECRET` | from Airpay |
| `AIRPAY_PAY_URL`, `AIRPAY_KITTYPE`, `AIRPAY_CHECKSUM_APPEND_DATE` | as in `.env.example` / Airpay mail |
| `AIRPAY_MOCK` | `false` |

**5. Domain + Airpay**
* Add your domain in the host's *Domains* settings (HTTPS is automatic and free).
* In the Airpay merchant panel set the return URL to `https://your-domain.com/api/payment/response`.

## 3. Airpay go-live checklist

1. Website must be **live on your domain with HTTPS**, showing courses with prices in ₹.
2. Pages Airpay checks (all done): Contact Us with full address/phone/email, Terms & Conditions, Privacy Policy, Refund & Cancellation Policy, Delivery Policy, About Us.
3. Get from Airpay: **Merchant ID, Username, Password, Secret (API key)** → put into `.env`.
4. In the Airpay merchant panel, set the **Return / Success / Failure URL** to:
   `https://YOUR-DOMAIN/api/payment/response`
5. Confirm with Airpay:
   * the **`kittype`** value for your account → `AIRPAY_KITTYPE`
   * whether their checksum appends today's date → `AIRPAY_CHECKSUM_APPEND_DATE` (current v3 docs: no)
   * sandbox vs live payment URL → `AIRPAY_PAY_URL`
6. Do a ₹1 test course (create in admin, unpublish after testing) and verify the order shows **SUCCESS** in Admin → Payments.

### How the payment is secured
* The fee is always read from the database on the server, so the browser can't change the amount.
* Airpay's response is verified with `ap_SecureHash` (CRC32) and the amount is cross-checked with the order before marking it **SUCCESS**.
* Card/UPI details never touch this server.

Integration code: `lib/airpay.ts`, `app/api/payment/*`.

## 3A. Student accounts and Google sign-in

* Students must log in to pay. They can sign up with email + password, or **Continue with Google**.
* Admin -> **Students** lists every account with its payments and total paid.
* To turn on Google sign-in: in [Google Cloud Console](https://console.cloud.google.com/) create a project -> **APIs & Services -> OAuth consent screen** (External, app name *Aarutrix*, your email) -> **Credentials -> Create credentials -> OAuth client ID -> Web application**. Add the authorised redirect URI `https://YOUR-DOMAIN/api/auth/google/callback` (and `http://localhost:3001/api/auth/google/callback` for local testing). Put the Client ID and Client secret in `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` and redeploy.
* Run `npm run db:setup -- --no-seed` once on each database to add the `users` table and `orders.user_id`.

## 4. Managing courses (admin)

* **Add the extra programmes** from the client's list (skips any that already exist): `node scripts/add-courses.mjs` for the local database, or `node scripts/add-courses.mjs .env.production.local` for the live database. Their fees are placeholders until the client confirms them.


* **Admin → Courses → + Add course**
* Syllabus format: a line starting with `#` is a module, and the lines after it are topics:
  ```
  # Module 1: Basics
  Variables and data types
  Loops
  # Module 2: Projects
  Mini project
  ```
* *Offer fee* (optional) is what the student pays online; the regular fee shows struck-through.
* Untick **Published** to hide a course without deleting it.

## Project structure

```
app/(site)/…        public pages (home, courses, contact, policies, enroll, payment status)
app/admin/…         admin login + panel pages
app/api/…           contact, payment (initiate/response/mock), admin APIs, uploaded images
components/         UI components (Header, Footer, CourseCard, forms, admin widgets)
lib/                db, auth, airpay, course helpers, site config
database/schema.sql MySQL schema
scripts/setup-db.mjs creates tables + sample data
```
