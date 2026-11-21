import Link from "next/link";
import type { Metadata } from "next";
import LegalPage, { ContactBlock } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Course Delivery Policy", description: `How courses purchased from ${site.name} are delivered after payment.` };

export default function DeliveryPage() {
  return (
    <LegalPage title="Course Delivery Policy">
      <p>
        <strong>{site.name}</strong> provides education and training services. We do <strong>not sell or ship any physical products</strong>,
        so no shipping charges apply. This policy explains how your course is delivered after a successful payment.
      </p>

      <h2>1. Enrolment Confirmation</h2>
      <ul>
        <li>As soon as your payment is successful, you will see a confirmation page with your Order ID.</li>
        <li>Our team will contact you by phone, WhatsApp or email <strong>within 24 working hours</strong> to confirm your batch, timings and start date.</li>
      </ul>

      <h2>2. Offline (Classroom) Courses</h2>
      <p>
        Classroom courses are delivered at our Head Office in Lalapet, Guntur or our Branch Office in Markapur, according to the branch you
        select. Classes begin on the batch start date communicated to you, which is normally within <strong>7 to 15 days</strong> of enrolment.
      </p>

      <h2>3. Online (Live) Courses</h2>
      <p>
        For online courses, the class link, schedule and access details are sent to your registered mobile number and/or email before the
        first class. Classes begin on the communicated batch start date, normally within <strong>7 to 15 days</strong> of enrolment.
      </p>

      <h2>4. Internship Phase (Training + Internship Programmes)</h2>
      <ul>
        <li>For courses that include an internship, the internship begins after you successfully complete the training phase.</li>
        <li>
          Before the internship starts, we share your internship start date, schedule, mentor details and the project work you will do, by
          phone, WhatsApp or email.
        </li>
        <li>
          The internship is delivered by {site.shortName} at our Guntur or Markapur centre, or online, for the duration mentioned on the
          course page.
        </li>
      </ul>

      <h2>5. Study Material and Certificates</h2>
      <ul>
        <li>Study material, where included, is provided in class or shared digitally (PDF, link or online portal).</li>
        <li>Course completion certificates are issued after you complete the course and assessment, either in person at the branch or digitally.</li>
        <li>For Training + Internship programmes, an internship completion certificate is also issued after you complete the internship.</li>
      </ul>

      <h2>6. Delays</h2>
      <p>
        If a batch start is delayed, we will inform you in advance. You may wait for the new date, move to another batch, or request a refund
        as per our <Link href="/refund-policy">Refund &amp; Cancellation Policy</Link>.
      </p>

      <h2>7. Did not receive confirmation?</h2>
      <p>If you have not heard from us within 24 working hours after a successful payment, please contact us with your Order ID:</p>
      <ContactBlock />
    </LegalPage>
  );
}
