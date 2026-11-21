"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Course } from "@/lib/courses";

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);

export default function CourseForm({ course, categories }: { course?: Course; categories: string[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(course?.title ?? "");
  const [slug, setSlug] = useState(course?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(course));
  const [image, setImage] = useState(course?.image_url ?? "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [internship, setInternship] = useState(Boolean(course?.includes_internship));
  const [price, setPrice] = useState(course?.price != null ? String(course.price) : "");
  const [salePrice, setSalePrice] = useState(course?.sale_price != null ? String(course.sale_price) : "");
  const [allowTerms, setAllowTerms] = useState(Boolean(course?.term1_amount));
  const [terms, setTerms] = useState<[string, string, string]>([
    course?.term1_amount != null ? String(course.term1_amount) : "",
    course?.term2_amount != null ? String(course.term2_amount) : "",
    course?.term3_amount != null ? String(course.term3_amount) : "",
  ]);
  const payable = Number(salePrice) > 0 && Number(salePrice) < Number(price) ? Number(salePrice) : Number(price) || 0;
  const termSum = terms.reduce((a, t) => a + (Number(t) || 0), 0);
  function splitEqually() {
    const base = Math.floor(payable / 3);
    setTerms([String(payable - base * 2), String(base), String(base)]);
  }

  async function upload(file: File) {
    setUploading(true);
    setError("");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    setUploading(false);
    if (!res.ok) return setError(json.error || "Upload failed");
    setImage(json.url);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const body = {
      ...Object.fromEntries(fd.entries()),
      title,
      slug,
      image_url: image,
      is_published: fd.get("is_published") === "on",
      is_featured: fd.get("is_featured") === "on",
      includes_internship: internship,
      allow_terms: allowTerms,
      term1_amount: terms[0],
      term2_amount: terms[1],
      term3_amount: terms[2],
    };
    const res = await fetch(course ? `/api/admin/courses/${course.id}` : "/api/admin/courses", {
      method: course ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return setError(json.error || "Could not save");
    router.push("/admin/courses");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <section className="card space-y-5 p-6">
          <h2 className="text-base">Basic details</h2>
          <div>
            <label className="label">Course title *</label>
            <input
              className="input"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
          </div>
          <div>
            <label className="label">URL slug *</label>
            <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 pl-3 text-sm text-slate-500 focus-within:border-brand-600">
              /courses/
              <input
                className="w-full rounded-r-xl border-0 bg-white px-2 py-2.5 text-slate-900 focus:outline-none"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugify(e.target.value));
                }}
              />
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label">Category *</label>
              <input name="category" className="input" required list="cat-list" defaultValue={course?.category ?? ""} placeholder="e.g. Digital Marketing" />
              <datalist id="cat-list">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div>
              <label className="label">Duration</label>
              <input name="duration" className="input" defaultValue={course?.duration ?? ""} placeholder="e.g. 3 Months" />
            </div>
            <div>
              <label className="label">Mode</label>
              <select name="mode" className="input" defaultValue={course?.mode ?? "Offline"}>
                {["Offline", "Online", "Online & Offline"].map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Level</label>
              <input name="level" className="input" defaultValue={course?.level ?? "Beginner"} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Language</label>
              <input name="language" className="input" defaultValue={course?.language ?? "Telugu & English"} />
            </div>
          </div>
          <div>
            <label className="label">Short description (shown on cards)</label>
            <textarea name="short_description" rows={2} maxLength={400} className="input" defaultValue={course?.short_description ?? ""} />
          </div>
          <div>
            <label className="label">Full description</label>
            <textarea name="description" rows={6} className="input" defaultValue={course?.description ?? ""} />
            <p className="mt-1 text-xs text-slate-500">Each new line becomes a paragraph.</p>
          </div>
        </section>

        <section className="card space-y-5 p-6">
          <h2 className="text-base">Course content</h2>
          <div>
            <label className="label">Highlights (one per line)</label>
            <textarea name="highlights" rows={4} className="input font-mono text-xs" defaultValue={course?.highlights ?? ""} placeholder={"Live projects\nCertificate on completion\nPlacement assistance"} />
          </div>
          <div>
            <label className="label">Syllabus</label>
            <textarea name="syllabus" rows={12} className="input font-mono text-xs" defaultValue={course?.syllabus ?? ""} placeholder={"# Module 1: Basics\nTopic one\nTopic two\n# Module 2: Advanced\nTopic three"} />
            <p className="mt-1 text-xs text-slate-500">Start a line with <b>#</b> for a module heading. Other lines are topics under it.</p>
          </div>
        </section>

        <section className="card space-y-5 p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base">Internship</h2>
              <p className="mt-1 text-xs text-slate-500">
                Tick this if the fee covers training <b>and</b> an internship. The website then shows the internship on the course card,
                a “Training + Internship programme” section and a “What your fee includes” list (useful for Airpay verification on high fees).
              </p>
            </div>
            <label className="flex shrink-0 items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={internship} onChange={(e) => setInternship(e.target.checked)} className="h-4 w-4" />
              Includes internship
            </label>
          </div>
          {internship && (
            <>
              <div>
                <label className="label">Internship duration *</label>
                <input name="internship_duration" required className="input" defaultValue={course?.internship_duration ?? ""} placeholder="e.g. 3 Months" />
              </div>
              <div>
                <label className="label">What the intern will do (one per line)</label>
                <textarea
                  name="internship_details"
                  rows={5}
                  className="input font-mono text-xs"
                  defaultValue={course?.internship_details ?? ""}
                  placeholder={"Work on live client projects under a mentor\nWeekly review and feedback sessions\nBuild a portfolio of completed project work\nInternship completion certificate"}
                />
                <p className="mt-1 text-xs text-slate-500">Leave empty to show a standard description.</p>
              </div>
            </>
          )}
        </section>
      </div>

      <div className="space-y-6">
        <section className="card space-y-5 p-6">
          <h2 className="text-base">Pricing (INR)</h2>
          {internship && <p className="rounded-lg bg-brand-50 p-2.5 text-xs text-brand-800">This fee will be shown as the <b>total programme fee (training + internship)</b>.</p>}
          <div>
            <label className="label">Regular fee *</label>
            <input name="price" type="number" min="0" step="1" required className="input" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div>
            <label className="label">Offer fee (optional)</label>
            <input name="sale_price" type="number" min="0" step="1" className="input" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} />
            <p className="mt-1 text-xs text-slate-500">If set, students pay this amount online.</p>
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block text-base font-bold text-slate-900">3-term payment</span>
              <span className="text-xs text-slate-500">Let students pay in Term 1, Term 2 and Term 3.</span>
            </span>
            <input type="checkbox" checked={allowTerms} onChange={(e) => setAllowTerms(e.target.checked)} className="h-4 w-4" />
          </label>
          {allowTerms && (
            <>
              {terms.map((t, i) => (
                <div key={i}>
                  <label className="label">Term {i + 1} amount *{i === 0 ? " (paid at enrolment)" : ""}</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    className="input"
                    value={t}
                    onChange={(e) => setTerms((prev) => prev.map((p, j) => (j === i ? e.target.value : p)) as [string, string, string])}
                  />
                </div>
              ))}
              <div className="flex items-center justify-between text-xs">
                <span className={Math.abs(termSum - payable) < 0.01 ? "font-semibold text-green-700" : "font-semibold text-red-600"}>
                  Total ₹{termSum.toLocaleString("en-IN")} / fee ₹{payable.toLocaleString("en-IN")}
                </span>
                <button type="button" onClick={splitEqually} className="font-semibold text-brand-700 hover:underline">Split equally</button>
              </div>
            </>
          )}
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="text-base">Course image</h2>
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="aspect-[16/10] w-full rounded-xl object-cover" />
          ) : (
            <div className="grid aspect-[16/10] place-items-center rounded-xl border-2 border-dashed border-slate-200 text-sm text-slate-400">No image (a branded card is shown)</div>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:font-semibold file:text-brand-700" />
          {uploading && <p className="text-xs text-slate-500">Uploading…</p>}
          <input className="input text-xs" placeholder="or paste image URL (https://…)" value={image} onChange={(e) => setImage(e.target.value)} />
          {image && <button type="button" onClick={() => setImage("")} className="text-xs font-semibold text-red-600">Remove image</button>}
          <p className="text-xs text-slate-500">JPG/PNG/WEBP, max 3 MB. Recommended 1200×750.</p>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="text-base">Visibility</h2>
          <label className="flex items-center gap-3 text-sm font-medium">
            <input type="checkbox" name="is_published" defaultChecked={course ? Boolean(course.is_published) : true} className="h-4 w-4" /> Published (visible on website)
          </label>
          <label className="flex items-center gap-3 text-sm font-medium">
            <input type="checkbox" name="is_featured" defaultChecked={Boolean(course?.is_featured)} className="h-4 w-4" /> Featured on home page
          </label>
          <div>
            <label className="label">Display order</label>
            <input name="sort_order" type="number" className="input" defaultValue={course?.sort_order ?? 0} />
            <p className="mt-1 text-xs text-slate-500">Orders the home page featured list (lower first). The Courses page always shows newest first.</p>
          </div>
        </section>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={saving || uploading} className="btn-primary w-full">{saving ? "Saving…" : course ? "Save changes" : "Create course"}</button>
      </div>
    </form>
  );
}
