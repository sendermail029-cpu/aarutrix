import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import CustomPayForm from "@/components/CustomPayForm";
import { query } from "@/lib/db";
import { getCurrentUser } from "@/lib/user-auth";
import { site, formatPhone, telLink } from "@/lib/site";
import { ShieldIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Student Fees",
  description: `Pay your course fees online at ${site.name}. Enter any amount and pay securely through Airpay.`,
};

export default async function PayFeesPage() {
  const user = await getCurrentUser();
  const courses = await query<{ id: number; title: string }>(
    "SELECT id, title FROM courses WHERE is_published = 1 ORDER BY created_at DESC"
  ).catch(() => []);

  return (
    <>
      <PageHero
        title="Student Fees"
        subtitle="Log in and pay any amount towards your fees, securely through Airpay."
        crumbs={[{ label: "Student Fees" }]}
        animated={false}
      />
      <section className="container-x grid gap-8 py-12 lg:grid-cols-3">
        <div className="card p-6 md:p-8 lg:col-span-2">
          {user ? (
            <CustomPayForm courses={courses} me={{ name: user.name, email: user.email, phone: user.phone }} />
          ) : (
            <div className="py-6 text-center">
              <p className="text-xl font-bold text-slate-900">Log in to pay your fees</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">Sign in or create a free account. Your payments and receipts are saved to your account.</p>
              <div className="mx-auto mt-6 grid max-w-sm gap-2">
                <a href="/api/auth/google?next=/pay-fees" className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">Continue with Google</a>
                <div className="grid grid-cols-2 gap-2">
                  <Link href="/login?next=/pay-fees" className="btn-primary py-2.5 text-sm">Log in</Link>
                  <Link href="/login?mode=signup&next=/pay-fees" className="btn-outline py-2.5 text-sm">Create account</Link>
                </div>
              </div>
            </div>
          )}
        </div>
        <aside className="card h-fit space-y-4 p-6 text-sm text-slate-600">
          <h2 className="text-lg">About this payment</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Use this page to pay any amount towards your course fees, such as a balance or an amount agreed with our team.</li>
            <li>The payment is saved to your account. Our team adjusts it against your fees, and you can see it under <Link href="/account" className="underline">My Account</Link>.</li>
            <li>Paying in terms? You can also use the <strong>Term 2 / Term 3</strong> buttons on your course on the <Link href="/courses" className="underline">Course Details</Link> page.</li>
          </ul>
          <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3 text-xs leading-5">
            <p className="font-semibold text-slate-900">How to pay by card</p>
            <ol className="mt-1 list-decimal space-y-1 pl-4">
              <li>Click <strong>Pay securely</strong>. You are taken to Airpay&apos;s secure payment page.</li>
              <li>Choose <strong>Card</strong>, then enter your card number and the details asked there, including the mobile number linked to your card for the OTP.</li>
              <li>Or pay by <strong>UPI</strong> or <strong>net banking</strong> on the same page.</li>
            </ol>
            <p className="mt-1.5 text-slate-500">Card details are entered only on Airpay&apos;s page, never on this website.</p>
          </div>
          <p className="flex gap-2 rounded-xl bg-slate-50 p-3 text-xs">
            <ShieldIcon className="h-4 w-4 shrink-0 text-brand-700" /> Payments are processed securely by Airpay.
          </p>
          <p className="text-xs">
            Not sure how much to pay? Call <a href={telLink(site.phones[0])} className="font-semibold text-brand-700">{formatPhone(site.phones[0])}</a>.
            See also our <Link href="/refund-policy" className="underline">Refund Policy</Link>.
          </p>
        </aside>
      </section>
    </>
  );
}
