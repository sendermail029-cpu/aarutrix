import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import { site, formatPhone, telLink } from "@/lib/site";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${site.name} – Head Office at Lalapet, Guntur and Branch at Nehru Street, Markapur. Call ${site.phones.join(" / ")}.`,
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Us"
        subtitle="Have a question about a course, fees or a payment? Reach out. We're happy to help."
        crumbs={[{ label: "Contact Us" }]}
      />

      {/* Quick contact cards */}
      <section className="container-x -mt-8 relative z-10">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card flex gap-4 p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-700 text-white"><PhoneIcon className="h-6 w-6" /></span>
            <div>
              <h2 className="text-base">Call us</h2>
              {site.phones.map((p) => (
                <a key={p} href={telLink(p)} className="block text-sm font-semibold text-slate-700 hover:text-brand-700">{formatPhone(p)}</a>
              ))}
            </div>
          </div>
          <div className="card flex gap-4 p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-700 text-white"><MailIcon className="h-6 w-6" /></span>
            <div className="min-w-0">
              <h2 className="text-base">Email us</h2>
              <a href={`mailto:${site.email}`} className="block break-all text-sm font-semibold text-slate-700 hover:text-brand-700">{site.email}</a>
              <p className="text-xs text-slate-500">We reply within 1 working day</p>
            </div>
          </div>
          <div className="card flex gap-4 p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-green-600 text-white"><WhatsAppIcon className="h-6 w-6" /></span>
            <div>
              <h2 className="text-base">WhatsApp</h2>
              <a href={`https://wa.me/91${site.phones[0]}`} target="_blank" rel="noopener noreferrer" className="block text-sm font-semibold text-slate-700 hover:text-green-700">
                Chat on {formatPhone(site.phones[0])}
              </a>
              <p className="flex items-center gap-1 text-xs text-slate-500"><ClockIcon className="h-3.5 w-3.5" /> {site.hours}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Form + addresses */}
      <section className="container-x grid gap-10 py-14 lg:grid-cols-5">
        <div className="card p-6 md:p-8 lg:col-span-3">
          <span className="eyebrow">Send a message</span>
          <h2 className="mt-3 text-2xl md:text-3xl">We&apos;d love to hear from you</h2>
          <p className="mt-2 text-sm text-slate-600">Fill in the form and our counsellor will get back to you shortly.</p>
          <div className="mt-6"><ContactForm branches={site.offices.map((o) => o.city)} /></div>
        </div>

        <div className="space-y-6 lg:col-span-2">
          {site.offices.map((o) => (
            <div key={o.label} className="card p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700"><PinIcon className="h-5 w-5" /></span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">{o.label}</p>
                  <h3 className="text-lg">{o.city}</h3>
                </div>
              </div>
              <address className="mt-4 not-italic text-sm leading-6 text-slate-700">
                {o.lines.map((l) => <span key={l} className="block">{l}</span>)}
              </address>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {site.phones.map((p) => (
                  <a key={p} href={telLink(p)} className="font-semibold text-brand-700">{formatPhone(p)}</a>
                ))}
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.mapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline mt-4 w-full"
              >
                Get directions
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Maps */}
      <section className="container-x pb-16">
        <div className="grid gap-6 md:grid-cols-2">
          {site.offices.map((o) => (
            <div key={o.label} className="overflow-hidden rounded-2xl border border-slate-200">
              <div className="bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800">{o.label} – {o.city}</div>
              <iframe
                title={`${o.label} map`}
                src={`https://www.google.com/maps?q=${encodeURIComponent(o.mapQuery)}&output=embed`}
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
