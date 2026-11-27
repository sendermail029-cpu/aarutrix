// Creates tables and (optionally) inserts sample courses.
// Usage:  npm run db:setup            -> tables + sample courses (only if courses table is empty)
//         npm run db:setup -- --no-seed
import "dotenv/config";
import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  multipleStatements: true,
});

const schema = fs.readFileSync(path.join(process.cwd(), "database", "schema.sql"), "utf8");
await conn.query(schema);

// Add columns introduced after the first release (safe to run many times; works on MySQL 8 and MariaDB).
const newColumns = {
  courses: {
    includes_internship: "TINYINT(1) NOT NULL DEFAULT 0 AFTER syllabus",
    internship_duration: "VARCHAR(60) NOT NULL DEFAULT '' AFTER includes_internship",
    internship_details: "TEXT AFTER internship_duration",
    term1_amount: "DECIMAL(10,2) NULL AFTER internship_details",
    term2_amount: "DECIMAL(10,2) NULL AFTER term1_amount",
    term3_amount: "DECIMAL(10,2) NULL AFTER term2_amount",
  },
  orders: {
    user_id: "INT UNSIGNED NULL AFTER preferred_branch",
    payment_type: "VARCHAR(10) NOT NULL DEFAULT 'FULL' AFTER user_id",
    term_no: "TINYINT NULL AFTER payment_type",
    enrollment_id: "VARCHAR(25) NULL AFTER term_no",
    term_plan: "VARCHAR(60) NULL AFTER enrollment_id",
  },
};
for (const [table, cols] of Object.entries(newColumns)) {
  for (const [col, def] of Object.entries(cols)) {
    const [[{ n }]] = await conn.query(
      "SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?",
      [table, col]
    );
    if (!n) {
      await conn.query(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
      console.log(`✔ Added column ${table}.${col}`);
    }
  }
}
const [[{ hasIdx }]] = await conn.query(
  "SELECT COUNT(*) AS hasIdx FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND INDEX_NAME = 'idx_orders_enrollment'"
);
if (!hasIdx) await conn.query("ALTER TABLE orders ADD INDEX idx_orders_enrollment (enrollment_id)");
const [[{ hasUserIdx }]] = await conn.query(
  "SELECT COUNT(*) AS hasUserIdx FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'orders' AND INDEX_NAME = 'idx_orders_user'"
);
if (!hasUserIdx) await conn.query("ALTER TABLE orders ADD INDEX idx_orders_user (user_id)");
console.log("✔ Tables ready");

const [[{ total }]] = await conn.query("SELECT COUNT(*) AS total FROM courses");
if (!process.argv.includes("--no-seed") && total === 0) {
  // Premium Training + Internship career programmes, each payable in full or in 3 terms.
  const courses = [
    {
      title: "Full Stack Development with Generative AI",
      category: "Programming",
      short_description:
        "A complete career programme: HTML, CSS, JavaScript, React, Next.js, Node.js, databases, cloud deployment and AI-powered applications, followed by a 3-month internship.",
      description:
        "This career programme takes you from the basics of web development to building and deploying complete, production-style applications, including apps that use Generative AI APIs.\n" +
        "Phase 1 is 6 months of instructor-led training with daily lab practice, assignments and projects. Phase 2 is a 3-month internship at Aarutrix, where you work on practical project tasks under a mentor and build a portfolio.\n" +
        "The programme fee covers the complete training, the internship, study material, both certificates and career support. You can pay the fee in full or in 3 terms.",
      duration: "6 Months",
      internship_duration: "3 Months",
      mode: "Online & Offline",
      level: "Beginner to Advanced",
      price: 100000,
      terms: [40000, 30000, 30000],
      featured: 1,
      highlights:
        "6 months instructor-led training + 3 months internship\nReal-world projects including AI-powered web apps\nGit, GitHub, cloud deployment and DevOps basics\nPortfolio, resume and mock interview preparation\nCourse and internship completion certificates\nPay in full or in 3 terms",
      syllabus:
        "# Web Foundations\nHow the web works, HTML5 and semantic markup\nCSS3, Flexbox, Grid and Tailwind CSS\nResponsive design\n# JavaScript & TypeScript\nModern JavaScript (ES6+)\nDOM, events and async programming\nTypeScript essentials\n# Frontend with React & Next.js\nComponents, state and hooks\nRouting, data fetching and forms\nNext.js App Router and server components\n# Backend & Databases\nNode.js and Express\nREST APIs and authentication\nMySQL and MongoDB\n# Generative AI for Developers\nWorking with AI APIs\nPrompt design for applications\nBuilding an AI chatbot and content tools\n# Deployment & Career\nGit and GitHub workflow\nCloud hosting, domains and SSL\nCapstone project, resume and interview preparation",
      internship_details:
        "Work on practical web and AI project tasks assigned and supervised by Aarutrix mentors\nFollow a real development workflow: requirements, Git, code reviews and deployment\nWeekly progress reviews and feedback\nBuild a portfolio of completed project work\nInternship completion certificate",
    },
    {
      title: "Data Science & AI with Python",
      category: "Data Science",
      short_description:
        "Python, statistics, data analysis, visualisation, SQL, machine learning and Generative AI, followed by a 3-month internship on data projects.",
      description:
        "Learn to collect, clean, analyse and model data, and to build machine learning and AI solutions with Python.\n" +
        "Phase 1 is 5 months of instructor-led training with hands-on labs and case studies. Phase 2 is a 3-month internship at Aarutrix on practical data projects under a mentor.\n" +
        "The programme fee covers the complete training, the internship, study material, both certificates and career support. You can pay the fee in full or in 3 terms.",
      duration: "5 Months",
      internship_duration: "3 Months",
      mode: "Online & Offline",
      level: "Beginner to Advanced",
      price: 75000,
      terms: [30000, 25000, 20000],
      featured: 1,
      highlights:
        "5 months instructor-led training + 3 months internship\nHands-on case studies with real datasets\nExcel, SQL, Power BI and Python libraries\nMachine learning and Generative AI projects\nCourse and internship completion certificates\nPay in full or in 3 terms",
      syllabus:
        "# Python for Data\nPython basics and data structures\nNumPy and Pandas\n# Statistics & Analysis\nDescriptive and inferential statistics\nExploratory data analysis\n# SQL & BI\nSQL queries and joins\nDashboards with Power BI\n# Visualisation\nMatplotlib and Seaborn\nStorytelling with data\n# Machine Learning\nRegression and classification\nClustering and model evaluation\nScikit-learn projects\n# AI & Capstone\nIntroduction to deep learning\nGenerative AI and LLM applications\nCapstone project and interview preparation",
      internship_details:
        "Work on data analysis and machine learning project tasks assigned by Aarutrix mentors\nClean, analyse and visualise real-world style datasets\nPresent findings in weekly review sessions\nBuild a portfolio of notebooks and dashboards\nInternship completion certificate",
    },
    {
      title: "Advanced Digital Marketing & Performance Marketing",
      category: "Digital Marketing",
      short_description:
        "SEO, Google Ads, Meta Ads, social media, content, email, analytics and AI marketing tools, followed by a 2-month internship on live campaigns.",
      description:
        "Become a complete digital marketer who can plan, run and measure campaigns that bring results.\n" +
        "Phase 1 is 4 months of instructor-led training with practical campaign work. Phase 2 is a 2-month internship at Aarutrix, where you work on marketing tasks for client and in-house campaigns under a mentor.\n" +
        "The programme fee covers the complete training, the internship, study material, both certificates and career support. You can pay the fee in full or in 3 terms.",
      duration: "4 Months",
      internship_duration: "2 Months",
      mode: "Online & Offline",
      level: "Beginner to Advanced",
      price: 60000,
      terms: [25000, 20000, 15000],
      featured: 1,
      highlights:
        "4 months instructor-led training + 2 months internship\nHands-on Google Ads and Meta Ads campaign practice\nSEO, content, social media and email marketing\nGoogle Analytics 4 and reporting\nCourse and internship completion certificates\nPay in full or in 3 terms",
      syllabus:
        "# Marketing Foundations\nDigital marketing funnel and buyer journey\nWebsites and landing pages\n# Search Engine Optimisation\nKeyword research\nOn-page, off-page and technical SEO\nLocal SEO and Google Business Profile\n# Performance Marketing\nGoogle Search, Display and YouTube Ads\nMeta (Facebook & Instagram) Ads\nBudgeting, bidding and optimisation\n# Social Media & Content\nContent strategy and calendars\nReels and short-form video\nAI tools for marketing content\n# Email, Analytics & Career\nEmail marketing and automation\nGoogle Analytics 4 and reporting\nFreelancing, portfolio and interview preparation",
      internship_details:
        "Assist with SEO, social media and ad campaign tasks supervised by Aarutrix mentors\nPrepare campaign reports and performance analysis\nWeekly reviews and feedback\nBuild a portfolio of campaign work\nInternship completion certificate",
    },
    {
      title: "UI/UX & Graphic Design Professional",
      category: "Design",
      short_description:
        "Design principles, Photoshop, Illustrator, Figma, UI/UX design and branding, followed by a 2-month internship on design projects.",
      description:
        "Learn to design brand identities, marketing creatives, websites and mobile app interfaces that look great and work well.\n" +
        "Phase 1 is 4 months of instructor-led training with design assignments every week. Phase 2 is a 2-month internship at Aarutrix on practical design projects under a mentor.\n" +
        "The programme fee covers the complete training, the internship, study material, both certificates and career support. You can pay the fee in full or in 3 terms.",
      duration: "4 Months",
      internship_duration: "2 Months",
      mode: "Offline",
      level: "Beginner to Advanced",
      price: 50000,
      terms: [20000, 15000, 15000],
      featured: 1,
      highlights:
        "4 months instructor-led training + 2 months internship\nAdobe Photoshop, Illustrator and Figma\nUI/UX design for websites and mobile apps\nPortfolio with branding and app design projects\nCourse and internship completion certificates\nPay in full or in 3 terms",
      syllabus:
        "# Design Fundamentals\nColour, typography and layout\nDesign thinking\n# Graphic Design\nAdobe Photoshop\nAdobe Illustrator\nSocial media creatives and print design\n# Branding\nLogo design\nBrand identity and style guides\n# UI/UX Design\nUser research and personas\nWireframes and user flows\nFigma: components, prototyping and handoff\n# Portfolio & Career\nCase-study portfolio\nFreelancing and interview preparation",
      internship_details:
        "Work on branding, social media and UI design tasks supervised by Aarutrix mentors\nDesign screens and prototypes in Figma from real requirements\nWeekly design reviews and feedback\nBuild a professional design portfolio\nInternship completion certificate",
    },
  ];

  let order = 1;
  for (const c of courses) {
    const slug = c.title.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    await conn.execute(
      `INSERT INTO courses (title, slug, category, short_description, description, duration, mode, level, price, sale_price, highlights, syllabus,
         includes_internship, internship_duration, internship_details, term1_amount, term2_amount, term3_amount, is_published, is_featured, sort_order)
       VALUES (?,?,?,?,?,?,?,?,?,NULL,?,?,1,?,?,?,?,?,1,?,?)`,
      [
        c.title, slug, c.category, c.short_description, c.description, c.duration, c.mode, c.level, c.price,
        c.highlights, c.syllabus, c.internship_duration, c.internship_details, ...c.terms, c.featured, order++,
      ]
    );
  }
  console.log(`✔ Inserted ${courses.length} programmes (edit or delete them in /admin)`);
}

await conn.end();
console.log("Done.");
