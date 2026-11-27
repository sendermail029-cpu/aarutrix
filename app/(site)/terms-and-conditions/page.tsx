import Link from "next/link";
import type { Metadata } from "next";
import LegalPage, { ContactBlock } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms & Conditions", description: `Terms and conditions for using the ${site.name} website and enrolling in courses.` };

export default function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions">
      <p>
        Welcome to the website of <strong>{site.name}</strong> (&quot;Aarutrix&quot;, &quot;we&quot;, &quot;us&quot; or &quot;our&quot;),
        with its head office at {site.offices[0].lines.join(" ")}. These Terms &amp; Conditions (&quot;Terms&quot;) govern your access to and use of
        this website and your enrolment in, and payment for, any course offered by us. By using this website or making a payment, you
        agree to these Terms. If you do not agree, please do not use the website.
      </p>

      <h2>1. Eligibility</h2>
      <p>
        You must be at least 18 years old to make a payment on this website. If you are below 18, a parent or legal guardian must
        complete the enrolment and payment on your behalf and accepts these Terms for you.
      </p>

      <h2>2. Courses and Information</h2>
      <ul>
        <li>Course details such as syllabus, duration, mode (online/offline), schedule and fees are displayed on the respective course page.</li>
        <li>We try to keep all information accurate and up to date. However, we may revise syllabus content, trainers, batch timings or the mode of delivery to improve quality or due to unavoidable circumstances. Any material change will be communicated to enrolled students.</li>
        <li>Batches start subject to a minimum number of students. If a batch is postponed, you may join the next batch or request a refund as per our <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>.</li>
      </ul>

      <h2>3. Enrolment and Account Information</h2>
      <p>
        When enrolling or paying, you agree to provide true, accurate and complete information. At minimum we ask for your name and mobile
        number; on the full enrolment form we also ask for your email address, postal address and preferred branch. Your enrolment is
        confirmed only after successful receipt of payment. We may refuse or cancel an enrolment that is
        based on false information, and refund the amount paid, less any payment gateway charges.
      </p>

      <h3>3A. Your Account</h3>
      <ul>
        <li>You need a free account to pay fees online. You can sign up with your email address and a password, or with Google.</li>
        <li>You are responsible for keeping your password safe and for all payments made from your account. Tell us at once if you suspect misuse.</li>
        <li>Your account shows your enrolled courses, term payments and payment history. We may suspend an account that is used for fraud or misuse.</li>
        <li>You can ask us to close your account at any time; payment records are kept as required by law (see our Privacy Policy).</li>
      </ul>

      <h2>4. Fees and Payment</h2>
      <ul>
        <li>
          All fees are listed in Indian Rupees (INR). The fee shown on the website is the full amount payable, with no convenience fees
          or hidden charges.
        </li>
        <li>Each course page lists exactly what the fee includes (training, study material, projects, internship where applicable, and certificates). The fee is payable in full at enrolment or, where the course page offers it, in 3 terms as described below.</li>
        <li>Online payments are processed through <strong>Airpay Payment Services Pvt. Ltd.</strong>, a third-party payment gateway, using UPI, debit/credit cards, net banking or other modes made available by them.</li>
        <li>We do not collect or store your card, UPI PIN or net-banking credentials. Your use of the payment gateway is also subject to the terms of Airpay and your bank.</li>
        <li>If your account is debited but the transaction is shown as failed or pending, please contact us with your Order ID. Such amounts are usually auto-reversed by the bank within 5–7 working days.</li>
        <li>
          <strong>Term (instalment) payment:</strong> where a course page shows the 3-term option, the student may pay the total fee in three
          terms instead of in full. The term amounts are shown on the course page and enrolment page and are fixed at the time of enrolment.
          No interest or extra charge applies. Term 1 is paid {site.termDue[0].toLowerCase()}; Term 2 is due{" "}
          {site.termDue[1].toLowerCase()}; Term 3 is due {site.termDue[2].toLowerCase()}. Terms 2 and 3 are paid online on our website
          (the term buttons on the course) using the student&apos;s name and the mobile number registered at Term 1.
        </li>
        <li>
          <strong>Pay Fees (any amount):</strong> students may also pay any amount towards their fees, such as a balance due or an amount agreed
          with our team, on the Pay Fees page using their name and mobile number. Such payments are adjusted against the student&apos;s
          programme fee and are covered by our Refund &amp; Cancellation Policy.
        </li>
        <li>
          Choosing the term option is a commitment to pay the <strong>total programme fee</strong>. If a term is not paid by its due date,
          we may pause class, internship and certificate access until the dues are cleared.
        </li>
        <li>Fees once paid are non-transferable to another person without our written approval.</li>
        <li>We may change course fees at any time. Changes do not affect enrolments already paid for.</li>
      </ul>

      <h2>5. Refunds and Cancellations</h2>
      <p>
        Refunds and cancellations are governed by our <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>, which forms
        part of these Terms.
      </p>

      <h2>6. Course Delivery and Access</h2>
      <p>
        Details on how and when courses are delivered after payment are described in our <Link href="/delivery-policy">Course Delivery Policy</Link>.
        We do not ship any physical goods. Study material, if any, is provided in class or digitally.
      </p>

      <h2>7. Student Conduct</h2>
      <ul>
        <li>Students must maintain discipline and respectful behaviour towards trainers, staff and fellow students, both in class and online.</li>
        <li>Recording, sharing, reselling or redistributing class sessions, study materials or software provided by us without written permission is strictly prohibited.</li>
        <li>We may suspend or cancel enrolment, without refund, in case of misconduct, harassment, damage to property or violation of these Terms.</li>
      </ul>

      <h2>8. Certificates</h2>
      <p>
        Course completion certificates are issued by Aarutrix to students who meet the attendance and assessment requirements of the course.
        Unless specifically mentioned, our certificates are not university degrees or government-recognised qualifications.
      </p>

      <h2>9. Placement Assistance</h2>
      <p>
        Where a course mentions placement assistance or support, we will help with resume preparation, interview practice and sharing job
        or internship opportunities. We do <strong>not</strong> guarantee a job, salary or placement.
      </p>

      <h3>9A. Training + Internship Programmes</h3>
      <ul>
        <li>
          Some of our courses are offered as a <strong>Training + Internship programme</strong>. This is clearly marked on the course card
          and course page, along with the internship duration and what the internship involves.
        </li>
        <li>
          For such programmes, the fee shown on the website is the <strong>total programme fee</strong> and covers both the training phase and
          the internship phase. No separate fee is charged for the internship.
        </li>
        <li>
          The internship starts after the student successfully completes the training phase, including the required attendance and
          assessments. The internship is conducted by {site.shortName} (at our centre, online, or on project work assigned and supervised by us).
        </li>
        <li>
          Internships are <strong>learning internships</strong> intended to give practical, hands-on experience. They are unpaid unless a
          stipend is specifically mentioned on the course page.
        </li>
        <li>
          An internship completion certificate is issued after the student completes the internship tasks and meets the attendance and
          conduct requirements. Completing an internship does not guarantee a job or placement.
        </li>
      </ul>

      <h2>10. Intellectual Property</h2>
      <p>
        All content on this website and in our courses, including text, graphics, logos, course material and videos, is the property of
        Aarutrix or its licensors and is protected by applicable intellectual property laws. You may use it only for your personal learning.
      </p>

      <h2>11. Use of the Website</h2>
      <p>
        You agree not to misuse this website, including attempting unauthorised access, introducing malicious code, or using it for any
        unlawful purpose. Links to third-party websites are provided for convenience only and we are not responsible for their content.
      </p>

      <h2>12. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, Aarutrix shall not be liable for any indirect, incidental or consequential loss arising
        from the use of this website or our courses. Our total liability for any claim relating to a course shall not exceed the
        fee paid by you for that course.
      </p>

      <h2>13. Privacy</h2>
      <p>
        Your personal information is handled as described in our <Link href="/privacy-policy">Privacy Policy</Link>.
      </p>

      <h2>14. Changes to these Terms</h2>
      <p>
        We may update these Terms from time to time. The updated version will be posted on this page with a revised &quot;Last updated&quot; date.
        Continued use of the website after changes means you accept the revised Terms.
      </p>

      <h2>15. Governing Law and Jurisdiction</h2>
      <p>
        These Terms are governed by the laws of India. Any dispute shall be subject to the exclusive jurisdiction of the courts at{" "}
        {site.jurisdiction}.
      </p>

      <h2>16. Contact Us</h2>
      <p>For any questions regarding these Terms, please contact:</p>
      <ContactBlock />
    </LegalPage>
  );
}
