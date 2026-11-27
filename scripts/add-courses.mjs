// Adds programmes from the client's course list WITHOUT touching existing ones (skips any slug already in the database).
// Usage:  node scripts/add-courses.mjs                       -> local database (.env.local)
//         node scripts/add-courses.mjs .env.production.local -> live database (TiDB)
// Fees below are PLACEHOLDERS until the client confirms them; edit them here or later in /admin.
import fs from "fs";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

const envFile = process.argv[2] || ".env.local";
if (!fs.existsSync(envFile)) throw new Error(`Env file not found: ${envFile}`);
dotenv.config({ path: envFile, override: true });

const common =
  "The programme fee covers the complete training, the internship, study material, both certificates and career support. You can pay the fee in full or in 3 terms.";

export const courses = [
  {
    title: "Java Full Stack Development",
    category: "Programming",
    short_description:
      "Core Java, Spring Boot, REST APIs, Hibernate, SQL and React, followed by a 3-month internship building full stack applications.",
    description:
      "Become a job-ready Java full stack developer, from core Java and object-oriented programming to Spring Boot back ends and React front ends.\n" +
      "Phase 1 is 6 months of instructor-led training with daily coding practice and projects. Phase 2 is a 3-month internship at Aarutrix on practical project work under a mentor.\n" +
      common,
    duration: "6 Months",
    internship_duration: "3 Months",
    mode: "Online & Offline",
    level: "Beginner to Advanced",
    price: 80000,
    terms: [32000, 24000, 24000],
    highlights:
      "6 months instructor-led training + 3 months internship\nCore Java to Spring Boot microservices\nReact front end and REST API integration\nMySQL, Git and deployment\nCourse and internship completion certificates\nPay in full or in 3 terms",
    syllabus:
      "# Core Java\nJava basics, data types and control flow\nObject-oriented programming\nCollections, exceptions and streams\n# Databases\nSQL and MySQL\nJDBC\n# Spring & Back End\nSpring Boot\nREST APIs\nHibernate / JPA\nSpring Security basics\n# Front End\nHTML, CSS and JavaScript\nReact fundamentals\n# Tools & Deployment\nGit and GitHub\nMaven, testing and deployment\nCapstone project and interview preparation",
    internship_details:
      "Build full stack features with Spring Boot and React, supervised by Aarutrix mentors\nWork with Git, code reviews and REST API design\nWeekly progress reviews and feedback\nBuild a portfolio of completed project work\nInternship completion certificate",
  },
  {
    title: "Python Programming with AI",
    category: "Programming",
    short_description:
      "Python from scratch, OOP, files, APIs, NumPy, Pandas and building small AI-powered tools, followed by a 2-month internship.",
    description:
      "Learn Python from the ground up and use it to automate tasks, work with data and build simple AI-powered applications.\n" +
      "Phase 1 is 3 months of instructor-led training with hands-on coding every class. Phase 2 is a 2-month internship at Aarutrix on practical Python projects under a mentor.\n" +
      common,
    duration: "3 Months",
    internship_duration: "2 Months",
    mode: "Online & Offline",
    level: "Beginner",
    price: 45000,
    terms: [18000, 13500, 13500],
    highlights:
      "3 months instructor-led training + 2 months internship\nPython basics to object-oriented programming\nNumPy, Pandas and working with data\nBuild AI-powered tools with AI APIs\nCourse and internship completion certificates\nPay in full or in 3 terms",
    syllabus:
      "# Python Basics\nVariables, data types and operators\nConditions, loops and functions\n# Data Structures & OOP\nLists, tuples, dictionaries and sets\nClasses, objects and inheritance\n# Working with Files & APIs\nFile handling and exceptions\nREST APIs and JSON\n# Data with Python\nNumPy\nPandas\n# Python with AI\nWorking with AI APIs\nBuilding a chatbot and automation scripts\nMini projects and interview preparation",
    internship_details:
      "Build Python scripts and small applications assigned by Aarutrix mentors\nAutomate real-world style tasks and work with data\nWeekly reviews and feedback\nBuild a portfolio of Python projects\nInternship completion certificate",
  },
  {
    title: "Power BI & Data Analytics",
    category: "Data Science",
    short_description:
      "Excel, SQL, Power BI, DAX and data storytelling to build business dashboards, followed by a 2-month internship on analytics projects.",
    description:
      "Learn to turn raw data into clear business dashboards and reports using Excel, SQL and Microsoft Power BI.\n" +
      "Phase 1 is 3 months of instructor-led training with real-world style datasets. Phase 2 is a 2-month internship at Aarutrix building dashboards and reports under a mentor.\n" +
      common,
    duration: "3 Months",
    internship_duration: "2 Months",
    mode: "Online & Offline",
    level: "Beginner to Advanced",
    price: 50000,
    terms: [20000, 15000, 15000],
    highlights:
      "3 months instructor-led training + 2 months internship\nAdvanced Excel and SQL for analysis\nPower BI dashboards, DAX and data modelling\nData storytelling and reporting\nCourse and internship completion certificates\nPay in full or in 3 terms",
    syllabus:
      "# Excel for Analysis\nFormulas, lookups and pivot tables\nCharts and data cleaning\n# SQL\nQueries, joins and aggregations\n# Power BI\nPower Query and data preparation\nData modelling and relationships\nDAX measures\nInteractive dashboards and reports\n# Analytics & Storytelling\nKPIs and business metrics\nPresenting insights\nCapstone dashboard and interview preparation",
    internship_details:
      "Build Power BI dashboards and reports from business requirements set by Aarutrix mentors\nClean and model datasets with Power Query and SQL\nPresent findings in weekly reviews\nBuild a portfolio of dashboards\nInternship completion certificate",
  },
  {
    title: "AWS Cloud & DevOps Engineering",
    category: "Cloud & DevOps",
    short_description:
      "Linux, AWS, Git, Docker, Kubernetes, Jenkins CI/CD and Terraform, followed by a 3-month internship on cloud deployment projects.",
    description:
      "Learn to build, deploy and run applications on the AWS cloud with modern DevOps tools and automation.\n" +
      "Phase 1 is 5 months of instructor-led training with hands-on labs. Phase 2 is a 3-month internship at Aarutrix on practical cloud and CI/CD tasks under a mentor.\n" +
      common,
    duration: "5 Months",
    internship_duration: "3 Months",
    mode: "Online & Offline",
    level: "Beginner to Advanced",
    price: 75000,
    terms: [30000, 22500, 22500],
    highlights:
      "5 months instructor-led training + 3 months internship\nCore AWS services: EC2, S3, IAM, VPC, RDS\nDocker, Kubernetes and Jenkins CI/CD\nInfrastructure as code with Terraform\nCourse and internship completion certificates\nPay in full or in 3 terms",
    syllabus:
      "# Foundations\nLinux and shell scripting\nNetworking basics\nGit and GitHub\n# AWS Cloud\nEC2, S3 and IAM\nVPC, load balancers and auto scaling\nRDS and CloudWatch\n# Containers\nDocker\nKubernetes\n# CI/CD & Automation\nJenkins pipelines\nTerraform\nAnsible basics\n# Projects & Career\nDeploying a full application on AWS\nAWS certification guidance and interview preparation",
    internship_details:
      "Deploy and maintain applications on AWS under the guidance of Aarutrix mentors\nBuild CI/CD pipelines with Jenkins and Docker\nWeekly reviews and feedback\nBuild a portfolio of cloud projects\nInternship completion certificate",
  },
  {
    title: "Cyber Security & Ethical Hacking",
    category: "Cyber Security",
    short_description:
      "Networking, Linux, ethical hacking, web and mobile application penetration testing and security tools, followed by a 3-month internship.",
    description:
      "Learn how attackers think and how to defend systems, using industry-standard security tools in a safe lab environment.\n" +
      "Phase 1 is 5 months of instructor-led training with hands-on labs. Phase 2 is a 3-month internship at Aarutrix on practical security assessment tasks under a mentor.\n" +
      common,
    duration: "5 Months",
    internship_duration: "3 Months",
    mode: "Online & Offline",
    level: "Beginner to Advanced",
    price: 70000,
    terms: [28000, 21000, 21000],
    highlights:
      "5 months instructor-led training + 3 months internship\nNetworking, Linux and security fundamentals\nEthical hacking and penetration testing labs\nWeb and mobile application security testing\nCourse and internship completion certificates\nPay in full or in 3 terms",
    syllabus:
      "# Foundations\nNetworking and protocols\nLinux for security\nSecurity concepts and frameworks\n# Ethical Hacking\nReconnaissance and scanning with Nmap\nVulnerability assessment\nSystem hacking and exploitation in labs\n# Application Security\nWeb application testing with Burp Suite\nOWASP Top 10\nMobile application penetration testing\n# Defence\nTraffic analysis with Wireshark\nIncident response basics\nReporting, career guidance and interview preparation",
    internship_details:
      "Carry out authorised security assessments in lab environments set by Aarutrix mentors\nWrite vulnerability reports with fixes\nWeekly reviews and feedback\nBuild a portfolio of assessment reports\nInternship completion certificate",
  },
  {
    title: "Software Testing: Selenium, API & Automation",
    category: "Software Testing",
    short_description:
      "Manual testing, Selenium with Java and Python, API testing with Postman and Rest Assured, JMeter and Cypress, followed by a 2-month internship.",
    description:
      "Learn manual and automation testing for web, API and mobile applications, with the tools companies use for QA.\n" +
      "Phase 1 is 4 months of instructor-led training with hands-on test projects. Phase 2 is a 2-month internship at Aarutrix testing real-world style applications under a mentor.\n" +
      common,
    duration: "4 Months",
    internship_duration: "2 Months",
    mode: "Online & Offline",
    level: "Beginner to Advanced",
    price: 55000,
    terms: [22000, 16500, 16500],
    highlights:
      "4 months instructor-led training + 2 months internship\nManual testing, test cases and bug reporting\nSelenium with Java and Python\nAPI testing with Postman, performance testing with JMeter\nCourse and internship completion certificates\nPay in full or in 3 terms",
    syllabus:
      "# Manual Testing\nSDLC, STLC and test types\nTest cases and bug reporting\nDatabase testing with SQL\n# Automation with Selenium\nSelenium with Java\nSelenium with Python\nTestNG and frameworks\n# API Testing\nREST API concepts\nPostman\nRest Assured\n# More Tools\nJMeter performance testing\nCypress and Playwright basics\nMobile testing basics\n# Career\nTest project, resume and interview preparation",
    internship_details:
      "Test web and API features of projects assigned by Aarutrix mentors\nWrite test cases, automation scripts and bug reports\nWeekly reviews and feedback\nBuild a portfolio of test suites\nInternship completion certificate",
  },
];

const slugify = (s) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 120);

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
});
console.log(`Database: ${process.env.DB_HOST} / ${process.env.DB_NAME}`);

const [[{ maxOrder }]] = await conn.query("SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM courses");
let order = Number(maxOrder) + 1;
let added = 0;
for (const c of courses) {
  const slug = slugify(c.title);
  const [[exists]] = await conn.query("SELECT id FROM courses WHERE slug = ? LIMIT 1", [slug]);
  if (exists) { console.log(`  - skipped (already exists): ${c.title}`); continue; }
  if (c.terms.reduce((a, b) => a + b, 0) !== c.price) throw new Error(`Terms do not add up to the fee for ${c.title}`);
  await conn.execute(
    `INSERT INTO courses (title, slug, category, short_description, description, duration, mode, level, price, sale_price, highlights, syllabus,
       includes_internship, internship_duration, internship_details, term1_amount, term2_amount, term3_amount, is_published, is_featured, sort_order)
     VALUES (?,?,?,?,?,?,?,?,?,NULL,?,?,1,?,?,?,?,?,1,1,?)`,
    [c.title, slug, c.category, c.short_description, c.description, c.duration, c.mode, c.level, c.price,
     c.highlights, c.syllabus, c.internship_duration, c.internship_details, ...c.terms, order++]
  );
  console.log(`  ✔ added: ${c.title} (₹${c.price.toLocaleString("en-IN")})`);
  added++;
}
console.log(`Done: ${added} added.`);
await conn.end();
