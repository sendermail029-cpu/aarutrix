import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getPublishedCourses } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/courses", "/about", "/contact", "/pay-fees", "/terms-and-conditions", "/privacy-policy", "/refund-policy", "/delivery-policy"];
  let courses: { slug: string; updated_at: string }[] = [];
  try {
    courses = await getPublishedCourses();
  } catch {}
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, lastModified: new Date() })),
    ...courses.map((c) => ({ url: `${site.url}/courses/${c.slug}`, lastModified: new Date(c.updated_at) })),
  ];
}
