import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser, safeNext } from "@/lib/user-auth";
import { CheckIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Log in or Sign up", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getCurrentUser()) redirect(next);

  return (
    <section className="bg-slate-50 py-10 md:py-16">
      <div className="container-x">
        <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-5">
          <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 to-brand-900 p-8 text-white md:col-span-2 md:flex">
            <div aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="relative">
              <h1 className="text-3xl text-white">{sp.mode === "signup" ? "Create your account" : "Welcome back"}</h1>
              <p className="mt-3 text-sm leading-6 text-brand-100">Log in to pay your course fees and see all your payments in one place.</p>
            </div>
            <ul className="relative space-y-3 text-sm text-brand-50">
              {["Pay full fee or in 3 terms", "Track your payments and receipts", "Pay your next term in one click"].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-accent-400" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="p-6 sm:p-8 md:col-span-3 md:p-10">
            <h1 className="mb-5 text-2xl md:hidden">{sp.mode === "signup" ? "Create your account" : "Log in"}</h1>
            <AuthForm initialMode={sp.mode === "signup" ? "signup" : "login"} next={next} error={sp.error} />
          </div>
        </div>
      </div>
    </section>
  );
}
