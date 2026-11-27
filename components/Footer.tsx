import Link from "next/link";
import Logo from "./Logo";
import { MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";
import { navLinks, policyLinks, site, formatPhone, telLink, whatsappLink } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo onDark className="h-16 px-3" />
          <p className="mt-4 max-w-sm text-sm leading-6 text-brand-200">{site.description}</p>
          <div className="mt-5 space-y-2 text-sm">
            {site.phones.map((p) => (
              <a key={p} href={telLink(p)} className="flex items-center gap-2 hover:text-white">
                <PhoneIcon className="h-4 w-4 text-accent-400" /> {formatPhone(p)}
              </a>
            ))}
            <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-white">
              <MailIcon className="h-4 w-4 text-accent-400" /> {site.email}
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
              <WhatsAppIcon className="h-4 w-4 text-accent-400" /> Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Policies</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {policyLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Our Offices</h3>
          <div className="mt-4 space-y-5 text-sm">
            {site.offices.map((o) => (
              <div key={o.label} className="flex gap-2.5">
                <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <address className="not-italic leading-6">
                  <span className="font-semibold text-white">{o.label}</span>
                  <br />
                  {o.lines.map((l) => (
                    <span key={l} className="block">{l}</span>
                  ))}
                </address>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-brand-300 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
          <p>Secure online payments · UPI · Cards · Net Banking</p>
        </div>
      </div>
    </footer>
  );
}
