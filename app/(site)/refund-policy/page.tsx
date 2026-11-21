import type { Metadata } from "next";
import LegalPage, { ContactBlock } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Refund & Cancellation Policy", description: `Refund and cancellation policy for courses at ${site.name}.` };

export default function RefundPage() {
  return (
    <LegalPage title="Refund & Cancellation Policy">
      <p>
        This Refund &amp; Cancellation Policy applies to all course fees paid to <strong>{site.name}</strong> through this website or at our
        centres. Please read it carefully before making a payment.
      </p>

      <h2>1. Cancellation by the Student</h2>
      <ul>
        <li>
          <strong>Before the batch starts:</strong> If you cancel your enrolment before your batch start date, you are eligible for a{" "}
          <strong>full refund</strong> of the course fee paid, less any payment gateway charges.
        </li>
        <li>
          <strong>Within 7 days of the batch start date:</strong> If you are not satisfied and cancel within the first 7 days from
          the batch start date, you are eligible for a refund of <strong>50%</strong> of the course fee paid.
        </li>
        <li>
          <strong>After 7 days of the batch start date:</strong> No refund will be given. You may instead request a one-time transfer to
          a later batch of the same course, subject to seat availability.
        </li>
      </ul>

      <h2>1A. Training + Internship Programmes</h2>
      <p>
        For courses that include an internship, the programme fee covers both the training phase and the internship phase. The refund rules
        in section 1 above apply from the <strong>start date of the training phase</strong>. Once the 7-day period after the training start
        date has passed, no refund is given for the training or the internship phase, including if the student chooses not to take up
        the internship. If {site.shortName} is unable to start the internship within 30 days of the student completing the training phase,
        the student may choose to wait for a new internship date or request a <strong>proportionate refund</strong> for the internship
        phase, calculated on the internship duration as a share of the total programme duration shown on the course page.
      </p>

      <h2>1B. Fees Paid in Terms (Instalments)</h2>
      <ul>
        <li>The refund rules in section 1 are applied to the <strong>total amount actually paid</strong> by the student at the time of cancellation.</li>
        <li>
          A student who cancels before a term&apos;s due date does not need to pay the remaining unpaid terms. Terms already paid are refunded only as
          per section 1.
        </li>
        <li>Term amounts are never collected automatically. Each term is a separate payment made by the student.</li>
      </ul>

      <h2>2. Cancellation by Aarutrix</h2>
      <p>
        If we cancel a course or a batch, or are unable to start it within 30 days of the announced start date, you may choose to
        join another batch or course, or receive a <strong>100% refund</strong> of the fee paid.
      </p>

      <h2>3. Duplicate or Failed Payments</h2>
      <ul>
        <li>If you are charged more than once for the same enrolment, the extra amount will be refunded in full.</li>
        <li>
          If your account is debited but the transaction fails, the amount is normally reversed automatically by your bank or by Airpay
          within 5–7 working days. If it is not, please contact us with your Order ID and bank reference.
        </li>
      </ul>

      <h2>4. How to Request a Refund</h2>
      <ol>
        <li>Email us at <a href={`mailto:${site.email}`}>{site.email}</a> or call +91 {site.phones[0]} from your registered mobile number or email.</li>
        <li>Mention your full name, course name, Order ID and reason for cancellation.</li>
        <li>We will acknowledge your request within 2 working days.</li>
      </ol>

      <h2>5. Refund Processing Time</h2>
      <p>
        Approved refunds are processed within <strong>7 working days</strong> of approval, to the <strong>original payment method</strong>{" "}
        (UPI, card or net banking) used during payment. Depending on your bank, it may take a further 5–7 working days for the
        amount to reflect in your account. We do not issue refunds in cash or to a different account.
      </p>

      <h2>6. Non-Refundable Cases</h2>
      <ul>
        <li>Requests made after the eligible period mentioned above.</li>
        <li>Enrolment cancelled due to misconduct or violation of our Terms &amp; Conditions.</li>
        <li>Fees for certification exams, third-party software licences or materials already issued to the student, where applicable.</li>
      </ul>

      <h2>7. Contact Us</h2>
      <p>For any questions about refunds or cancellations, please contact:</p>
      <ContactBlock />
    </LegalPage>
  );
}
