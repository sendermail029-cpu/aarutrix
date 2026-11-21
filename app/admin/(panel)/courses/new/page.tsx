import Link from "next/link";
import CourseForm from "@/components/admin/CourseForm";
import { query } from "@/lib/db";

export default async function NewCoursePage() {
  const cats = await query<{ category: string }>("SELECT DISTINCT category FROM courses ORDER BY category");
  return (
    <div>
      <Link href="/admin/courses" className="text-sm font-semibold text-brand-700">← All courses</Link>
      <h1 className="mt-2 text-2xl">Add new course</h1>
      <CourseForm categories={cats.map((c) => c.category)} />
    </div>
  );
}
