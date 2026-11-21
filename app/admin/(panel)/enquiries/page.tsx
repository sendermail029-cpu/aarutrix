import { query } from "@/lib/db";
import EnquiryActions from "@/components/admin/EnquiryActions";

type Enquiry = { id: number; name: string; email: string; phone: string; branch: string; subject: string; message: string; is_read: number; created_at: Date };

export default async function EnquiriesPage() {
  const rows = await query<Enquiry>("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 300");
  return (
    <div>
      <h1 className="text-2xl">Enquiries</h1>
      <p className="text-sm text-slate-500">Messages submitted through the Contact Us page.</p>
      <div className="mt-6 space-y-4">
        {rows.map((r) => (
          <div key={r.id} className={`card p-5 ${r.is_read ? "opacity-75" : "border-l-4 border-l-brand-600"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{r.name} {!r.is_read && <span className="ml-1 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-700">New</span>}</p>
                <p className="text-sm">
                  <a href={`tel:${r.phone}`} className="text-brand-700">{r.phone}</a>
                  {r.email && <> · <a href={`mailto:${r.email}`} className="text-brand-700">{r.email}</a></>}
                  {r.branch && <> · {r.branch}</>}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500">{new Date(r.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</span>
                <EnquiryActions id={r.id} isRead={Boolean(r.is_read)} />
              </div>
            </div>
            {r.subject && <p className="mt-3 font-medium text-slate-800">{r.subject}</p>}
            <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{r.message}</p>
          </div>
        ))}
        {!rows.length && <p className="card p-8 text-center text-slate-500">No enquiries yet.</p>}
      </div>
    </div>
  );
}
