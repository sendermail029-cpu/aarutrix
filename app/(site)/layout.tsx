import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeatureStrip from "@/components/FeatureStrip";
import ScrollReveal from "@/components/ScrollReveal";
import HelpWidget from "@/components/HelpWidget";
import { query } from "@/lib/db";
import type { MenuCourse } from "@/lib/site";

async function loadMenuCourses() {
  try {
    return await query<MenuCourse>(
      "SELECT title, slug, category FROM courses WHERE is_published = 1 ORDER BY category ASC, title ASC"
    );
  } catch (e) {
    console.error("menu courses", e);
    return [] as MenuCourse[];
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const courses = await loadMenuCourses();
  return (
    <>
      <Header courses={courses} />
      <main className="min-h-[60vh]">{children}</main>
      <FeatureStrip />
      <Footer />
      <HelpWidget />
      <ScrollReveal />
    </>
  );
}
