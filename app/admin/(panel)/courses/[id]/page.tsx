import Link from "next/link";
import { notFound } from "next/navigation";
import CourseForm from "@/components/admin/CourseForm";
import { query } from "@/lib/db";
import { getCourseById } from "@/lib/courses";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const course = Number.isInteger(id) ? await getCourseById(id) : null;
  if (!course) notFound();
  const cats = await query<{ category: string }>("SELECT DISTINCT category FROM courses ORDER BY category");
  return (
    <div>
      <Link href="/admin/courses" className="text-sm font-semibold text-brand-700">← All courses</Link>
      <h1 className="mt-2 text-2xl">Edit: {course.title}</h1>
      <CourseForm course={JSON.parse(JSON.stringify(course))} categories={cats.map((c) => c.category)} />
    </div>
  );
}
