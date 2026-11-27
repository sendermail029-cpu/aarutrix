// Single place to edit company details shown across the site, footer and policies.
export const site = {
  name: "Aarutrix Digital Solutions and Services",
  shortName: "Aarutrix",
  tagline: "Practical, job-ready courses taught by industry trainers",
  description:
    "Aarutrix Digital Solutions and Services offers practical, job-oriented computer and digital skills courses in Guntur and Markapur, with online enrolment and secure payments.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  email: "aarutrix.support@gmail.com",
  phones: ["9553955368", "9966020220"],
  hours: "Monday – Saturday, 9:30 AM – 7:00 PM",
  jurisdiction: "Guntur, Andhra Pradesh",
  offices: [
    {
      label: "Head Office",
      city: "Guntur",
      lines: [
        "Opp. Venkateswara Swamy Temple,",
        "Near South Indian Shopping Mall,",
        "Lalapet, Guntur,",
        "Andhra Pradesh – 522003",
      ],
      mapQuery: "Venkateswara Swamy Temple, Lalapet, Guntur, Andhra Pradesh 522003",
    },
    {
      label: "Branch Office",
      city: "Markapur",
      lines: [
        "Aarutrix Digital Solutions and Services,",
        "Nehru Street, Markapur,",
        "Markapur District,",
        "Andhra Pradesh – 523316",
      ],
      mapQuery: "Nehru Street, Markapur, Andhra Pradesh 523316",
    },
  ],
  policiesUpdated: "21 November 2026",
  /** When each instalment is due, for courses that allow 3-term payment. Shown on course pages, enroll page and policies. */
  termDue: [
    "At the time of enrolment",
    "Within 30 days of the batch start date",
    "Within 60 days of the batch start date (before the internship begins)",
  ],
};

export const formatPhone = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;
export const telLink = (p: string) => `tel:+91${p}`;

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Course Details" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
  { href: "/pay-fees", label: "Student Fees" },
];

/** A published course as shown in the header menu and search. */
export type MenuCourse = { title: string; slug: string; category: string };

/** WhatsApp chat link with an optional pre-filled message. */
export const whatsappLink = (text = "Hi Aarutrix, I need help choosing a course.") =>
  `https://wa.me/91${site.phones[0]}?text=${encodeURIComponent(text)}`;

export const policyLinks = [
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/refund-policy", label: "Refund & Cancellation Policy" },
  { href: "/delivery-policy", label: "Course Delivery Policy" },
];
