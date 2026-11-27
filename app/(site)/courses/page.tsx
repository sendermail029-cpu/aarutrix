import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { isRecent } from "@/components/CourseCard";
import HomeCourseCard from "@/components/HomeCourseCard";
import { getPublishedCourses, getCategories } from "@/lib/courses";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Courses",
  description: "Browse all courses offered by Aarutrix Digital Solutions and Services – fees, duration, syllabus and online enrollment.",
};

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string }> }) {
  const { category, q: rawQ } = await searchParams;
  const q = (rawQ || "").trim().slice(0, 60);
  const [courses, categories] = await Promise.all([getPublishedCourses(category, q), getCategories()]);

  const chip = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${
      active ? "bg-brand-700 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-brand-600 hover:text-brand-700"
    }`;

  return (
    <>
      <PageHero
        title="Course Details"
        subtitle="Practical, job-oriented programmes with transparent fees. Choose a course and enroll online."
        crumbs={[{ label: "Course Details" }]}
        image="/courses-hero.jpg"
        animated={false}
      />
      <section className="container-x py-12 md:py-16">
        <div className="flex flex-wrap gap-2">
          <Link href="/courses" className={chip(!category)}>All Courses</Link>
          {categories.map((c) => (
            <Link key={c.category} href={`/courses?category=${encodeURIComponent(c.category)}`} className={chip(category === c.category)}>
              {c.category}
            </Link>
          ))}
        </div>
        <p className="mt-6 text-sm text-slate-500">
          Showing {courses.length} course{courses.length === 1 ? "" : "s"}
          {category ? ` in “${category}”` : ""}
          {q ? ` matching “${q}”` : ""}
          {(q || category) && (
            <Link href="/courses" className="ml-2 font-semibold text-brand-700 hover:underline">Clear</Link>
          )}
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {courses.map((c, i) => (
            <div key={c.id} data-aos="fade-up" data-aos-delay={(i % 4) * 100} className="flex [&>article]:w-full">
              <HomeCourseCard course={c} isNew={i < 2 && isRecent(c)} />
            </div>
          ))}
        </div>
        {!courses.length && (
          <div className="mt-6 rounded-2xl bg-slate-50 p-10 text-center text-slate-500">
            No courses found. <Link href="/contact" className="font-semibold text-brand-700">Contact us</Link> for upcoming batches.
          </div>
        )}
      </section>
    </>
  );
}
