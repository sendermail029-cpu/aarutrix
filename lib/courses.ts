import { query } from "./db";

export type Course = {
  id: number;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  description: string;
  duration: string;
  mode: string;
  level: string;
  language: string;
  price: number;
  sale_price: number | null;
  image_url: string | null;
  highlights: string;
  syllabus: string;
  includes_internship: number;
  internship_duration: string;
  internship_details: string | null;
  term1_amount: number | null;
  term2_amount: number | null;
  term3_amount: number | null;
  is_published: number;
  is_featured: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export const finalPrice = (c: Pick<Course, "price" | "sale_price">) =>
  c.sale_price != null && Number(c.sale_price) > 0 && Number(c.sale_price) < Number(c.price)
    ? Number(c.sale_price)
    : Number(c.price);

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export const lines = (s: string | null | undefined) =>
  (s || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/**
 * 3-term instalment plan for a course, or null if the course is "full payment only".
 * Valid only when all three amounts are set and add up exactly to the fee the student pays.
 */
export function termPlan(c: Pick<Course, "price" | "sale_price" | "term1_amount" | "term2_amount" | "term3_amount">) {
  const t = [c.term1_amount, c.term2_amount, c.term3_amount].map((v) => (v == null ? 0 : Number(v)));
  if (t.some((v) => !(v > 0))) return null;
  const sum = Math.round(t.reduce((a, b) => a + b, 0) * 100) / 100;
  return Math.abs(sum - finalPrice(c)) < 0.01 ? (t as [number, number, number]) : null;
}

/** Standard internship description, used when the admin leaves "What the intern will do" empty. */
export const DEFAULT_INTERNSHIP_POINTS = [
  "Hands-on internship on practical, real-world project work related to the course",
  "Guidance and regular reviews from an assigned mentor / trainer",
  "Build a portfolio of completed work to show employers",
  "Internship completion certificate after successful completion",
];

export const internshipPoints = (c: Pick<Course, "internship_details">) => {
  const own = lines(c.internship_details);
  return own.length ? own : DEFAULT_INTERNSHIP_POINTS;
};

/** Plain list of everything the fee covers – shown on the course page and enroll page. */
export function feeIncludes(c: Pick<Course, "duration" | "mode" | "includes_internship" | "internship_duration">) {
  const items = [
    `Instructor-led training${c.duration ? ` (${c.duration})` : ""}${c.mode ? `, ${c.mode.toLowerCase()}` : ""}`,
    "Study material, lab practice, assignments and projects",
  ];
  if (c.includes_internship) items.push(`Internship programme${c.internship_duration ? ` (${c.internship_duration})` : ""} with mentor guidance`);
  items.push("Course completion certificate");
  if (c.includes_internship) items.push("Internship completion certificate");
  items.push("Career support – resume preparation and interview practice");
  return items;
}

/** Syllabus format: lines starting with "# " are module headings, the rest are topics. */
export function parseSyllabus(s: string) {
  const modules: { title: string; topics: string[] }[] = [];
  for (const line of lines(s)) {
    if (line.startsWith("#")) modules.push({ title: line.replace(/^#+\s*/, ""), topics: [] });
    else {
      if (!modules.length) modules.push({ title: "Course Content", topics: [] });
      modules[modules.length - 1].topics.push(line.replace(/^[-*]\s*/, ""));
    }
  }
  return modules;
}

/** Courses page list: newest courses first, optionally by category and/or a search term. */
export async function getPublishedCourses(category?: string, search?: string) {
  const where = ["is_published = 1"];
  const params: unknown[] = [];
  if (category) { where.push("category = ?"); params.push(category); }
  const q = (search || "").trim().slice(0, 60);
  if (q) {
    where.push("(title LIKE ? OR category LIKE ? OR short_description LIKE ?)");
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  return query<Course>(`SELECT * FROM courses WHERE ${where.join(" AND ")} ORDER BY created_at DESC, id DESC`, params);
}

export async function getFeaturedCourses(limit = 6) {
  const rows = await query<Course>(
    "SELECT * FROM courses WHERE is_published = 1 ORDER BY is_featured DESC, sort_order ASC, created_at DESC LIMIT ?",
    [limit]
  );
  return rows;
}

export async function getCategories() {
  const rows = await query<{ category: string; total: number }>(
    "SELECT category, COUNT(*) AS total FROM courses WHERE is_published = 1 GROUP BY category ORDER BY category"
  );
  return rows;
}

export async function getCourseBySlug(slug: string, includeDrafts = false) {
  const rows = await query<Course>(
    `SELECT * FROM courses WHERE slug = ? ${includeDrafts ? "" : "AND is_published = 1"} LIMIT 1`,
    [slug]
  );
  return rows[0] || null;
}

export async function getCourseById(id: number) {
  const rows = await query<Course>("SELECT * FROM courses WHERE id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}
