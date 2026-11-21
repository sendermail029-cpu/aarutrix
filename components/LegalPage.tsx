import PageHero from "./PageHero";
import { site } from "@/lib/site";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHero title={title} subtitle={`Last updated: ${site.policiesUpdated}`} crumbs={[{ label: title }]} />
      <section className="container-x py-12 md:py-16">
        <article className="legal mx-auto max-w-3xl text-[15px] text-slate-700">{children}</article>
      </section>
    </>
  );
}

export function ContactBlock() {
  return (
    <div className="not-prose mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7">
      <p className="!mb-1 font-semibold text-slate-900">{site.name}</p>
      <p className="!mb-1">
        <strong>Head Office:</strong> {site.offices[0].lines.join(" ")}
      </p>
      <p className="!mb-1">
        <strong>Branch Office:</strong> {site.offices[1].lines.join(" ")}
      </p>
      <p className="!mb-1">
        <strong>Phone:</strong> +91 {site.phones.join(", +91 ")}
      </p>
      <p className="!mb-0">
        <strong>Email:</strong> <a href={`mailto:${site.email}`}>{site.email}</a>
      </p>
    </div>
  );
}
