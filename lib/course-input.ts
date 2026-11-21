import { slugify } from "./courses";

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const n = (v: unknown) => {
  const x = Number(v);
  return Number.isFinite(x) && x >= 0 ? Math.round(x * 100) / 100 : NaN;
};

/** Validates admin course form input and returns DB-ready values or an error message. */
export function parseCourseInput(b: Record<string, unknown>) {
  const title = s(b.title, 200);
  if (!title) return { error: "Title is required" } as const;
  const slug = slugify(s(b.slug, 140) || title);
  if (!slug) return { error: "Slug is invalid" } as const;
  const price = n(b.price);
  if (Number.isNaN(price)) return { error: "Price must be a valid number" } as const;
  const saleRaw = b.sale_price === "" || b.sale_price == null ? null : n(b.sale_price);
  if (saleRaw !== null && Number.isNaN(saleRaw)) return { error: "Offer price must be a valid number" } as const;
  if (saleRaw !== null && saleRaw > price) return { error: "Offer price cannot be more than the regular price" } as const;

  // 3-term payment: either all three amounts (adding up to the fee the student pays) or none.
  let terms: [number, number, number] | [null, null, null] = [null, null, null];
  if (b.allow_terms) {
    const t = [b.term1_amount, b.term2_amount, b.term3_amount].map(n);
    if (t.some((v) => Number.isNaN(v) || !(v > 0))) return { error: "Enter all 3 term amounts (each more than 0)" } as const;
    const payable = saleRaw !== null && saleRaw > 0 && saleRaw < price ? saleRaw : price;
    const sum = Math.round((t[0] + t[1] + t[2]) * 100) / 100;
    if (Math.abs(sum - payable) >= 0.01)
      return { error: `Term 1 + Term 2 + Term 3 must add up to the fee (₹${payable}). Currently ₹${sum}.` } as const;
    terms = t as [number, number, number];
  }

  const image = s(b.image_url, 500);
  if (image && !/^(\/api\/uploads\/|https?:\/\/)/.test(image)) return { error: "Image URL must start with https:// or be an uploaded image" } as const;

  return {
    data: {
      title,
      slug,
      category: s(b.category, 100) || "General",
      short_description: s(b.short_description, 400),
      description: s(b.description, 20000),
      duration: s(b.duration, 60),
      mode: s(b.mode, 40),
      level: s(b.level, 40),
      language: s(b.language, 60),
      price,
      sale_price: saleRaw,
      image_url: image || null,
      highlights: s(b.highlights, 5000),
      syllabus: s(b.syllabus, 50000),
      includes_internship: b.includes_internship ? 1 : 0,
      internship_duration: b.includes_internship ? s(b.internship_duration, 60) : "",
      internship_details: b.includes_internship ? s(b.internship_details, 5000) : "",
      term1_amount: terms[0],
      term2_amount: terms[1],
      term3_amount: terms[2],
      is_published: b.is_published ? 1 : 0,
      is_featured: b.is_featured ? 1 : 0,
      sort_order: Math.trunc(Number(b.sort_order) || 0),
    },
  } as const;
}

export const COURSE_COLUMNS = [
  "title", "slug", "category", "short_description", "description", "duration", "mode", "level", "language",
  "price", "sale_price", "image_url", "highlights", "syllabus", "includes_internship", "internship_duration",
  "internship_details", "term1_amount", "term2_amount", "term3_amount", "is_published", "is_featured", "sort_order",
] as const;
