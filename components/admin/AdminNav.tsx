"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Logo from "@/components/Logo";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/orders", label: "Payments" },
  { href: "/admin/students", label: "Students" },
  { href: "/admin/security", label: "Security" },
  { href: "/admin/enquiries", label: "Enquiries" },
];

export default function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <aside className="border-b border-slate-200 bg-brand-950 text-brand-100 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0">
      <div className="flex items-center justify-between gap-3 p-4 lg:block lg:p-6">
        <div className="flex items-center gap-2.5">
          <Logo variant="icon" onDark href="/admin" className="h-10 !p-1" />
          <Link href="/admin" className="font-bold text-white">Aarutrix Admin</Link>
        </div>
        <Link href="/" target="_blank" className="text-xs text-brand-300 hover:text-white lg:mt-2 lg:block">View website ↗</Link>
      </div>
      <nav className="flex flex-wrap gap-1 px-3 pb-3 lg:flex-col lg:flex-nowrap lg:px-4">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold ${
              active(l.href) ? "bg-white/10 text-white" : "text-brand-200 hover:bg-white/5 hover:text-white"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="hidden border-t border-white/10 p-4 text-xs lg:absolute lg:bottom-0 lg:block lg:w-64">
        <p className="truncate text-brand-300">{email}</p>
        <button onClick={logout} className="mt-2 font-semibold text-white hover:underline">Log out</button>
      </div>
      <div className="px-4 pb-3 lg:hidden">
        <button onClick={logout} className="text-xs font-semibold text-white">Log out</button>
      </div>
    </aside>
  );
}
