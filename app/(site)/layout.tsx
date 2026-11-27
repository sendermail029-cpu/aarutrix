import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeatureStrip from "@/components/FeatureStrip";
import ScrollReveal from "@/components/ScrollReveal";
import HelpWidget from "@/components/HelpWidget";
import { query } from "@/lib/db";
import type { MenuCourse } from "@/lib/site";
import { getCurrentUser } from "@/lib/user-auth";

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
  const [courses, user] = await Promise.all([loadMenuCourses(), getCurrentUser().catch(() => null)]);
  return (
    <>
      <Header courses={courses} user={user ? { name: user.name, email: user.email, avatar: user.avatar_url } : null} />
      <main className="min-h-[60vh]">{children}</main>
      <FeatureStrip />
      <Footer />
      <HelpWidget />
      <ScrollReveal />
    </>
  );
}
