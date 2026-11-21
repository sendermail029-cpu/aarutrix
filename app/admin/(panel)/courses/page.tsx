import Link from "next/link";
import { query } from "@/lib/db";
import { finalPrice, inr, type Course } from "@/lib/courses";
import DeleteCourseButton from "@/components/admin/DeleteCourseButton";

export default async function AdminCoursesPage() {
  const courses = await query<Course>("SELECT * FROM courses ORDER BY sort_order ASC, created_at DESC");
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl">Courses</h1>
          <p className="text-sm text-slate-500">Create, edit, publish or remove courses shown on the website.</p>
        </div>
        <Link href="/admin/courses/new" className="btn-primary">+ Add course</Link>
      </div>
      <div className="card mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Course</th><th className="p-3">Category</th><th className="p-3">Fee</th>
              <th className="p-3">Status</th><th className="p-3">Order</th><th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((c) => (
              <tr key={c.id}>
                <td className="p-3">
                  <p className="font-semibold text-slate-900">{c.title}</p>
                  <p className="text-xs text-slate-500">/courses/{c.slug}</p>
                </td>
                <td className="p-3">{c.category}</td>
                <td className="p-3">
                  <span className="font-semibold">{inr(finalPrice(c))}</span>
                  {finalPrice(c) < Number(c.price) && <span className="ml-1 text-xs text-slate-400 line-through">{inr(Number(c.price))}</span>}
                </td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${c.is_published ? "bg-green-100 text-green-700" : "bg-slate-200 text-slate-600"}`}>
                    {c.is_published ? "Published" : "Draft"}
                  </span>
                  {c.is_featured ? <span className="ml-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">Featured</span> : null}
                </td>
                <td className="p-3">{c.sort_order}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <Link href={`/courses/${c.slug}`} target="_blank" className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">View</Link>
                    <Link href={`/admin/courses/${c.id}`} className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-800">Edit</Link>
                    <DeleteCourseButton id={c.id} title={c.title} />
                  </div>
                </td>
              </tr>
            ))}
            {!courses.length && (
              <tr><td colSpan={6} className="p-8 text-center text-slate-500">No courses yet. <Link href="/admin/courses/new" className="font-semibold text-brand-700">Add your first course</Link>.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
