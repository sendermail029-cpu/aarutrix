import Link from "next/link";
import type { Metadata } from "next";
import LegalPage, { ContactBlock } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy", description: `How ${site.name} collects, uses and protects your personal information.` };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        <strong>{site.name}</strong> (&quot;Aarutrix&quot;, &quot;we&quot;, &quot;us&quot;) respects your privacy. This Privacy Policy explains what
        personal information we collect through this website, how we use it, and the choices you have. It is published in accordance with
        the Information Technology Act, 2000, the rules made under it, and the Digital Personal Data Protection Act, 2023.
      </p>

      <h2>1. Information We Collect</h2>
      <h3>a) Information you give us</h3>
      <ul>
        <li><strong>Enrolment details:</strong> name, mobile number, email address, postal address, city, state, PIN code and preferred branch.</li>
        <li>
          <strong>Account details:</strong> when you create an account we store your name, email address, mobile number and a securely hashed
          password (we never store your password itself). If you choose <strong>Continue with Google</strong>, Google shares your name, email
          address and profile picture with us; we do not receive your Google password.
        </li>
        <li><strong>Enquiry details:</strong> information you submit through our contact form, phone, email or WhatsApp.</li>
      </ul>
      <h3>b) Payment information</h3>
      <p>
        Payments are processed by our payment gateway partner, <strong>Airpay Payment Services Pvt. Ltd.</strong> We do <strong>not</strong> collect
        or store your card number, CVV, UPI PIN or net-banking passwords. We only receive the transaction result from Airpay, such as
        the transaction ID, amount, payment mode and status.
      </p>
      <h3>c) Information collected automatically</h3>
      <p>
        Like most websites, our servers may log technical information such as IP address, browser type, device, pages visited and time of
        visit, for security and to improve the website. We use only essential cookies, to keep you (and our administrators) signed in. We do not use advertising or tracking cookies.
      </p>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To process your enrolment and payment and send confirmations and receipts.</li>
        <li>To contact you about batch schedules, classes, certificates and course updates.</li>
        <li>To respond to your enquiries and provide student support.</li>
        <li>To process refunds, where applicable.</li>
        <li>To prevent fraud, keep the website secure and meet legal and accounting obligations.</li>
        <li>With your consent, to inform you about new courses and offers. You can opt out at any time.</li>
      </ul>

      <h2>3. Sharing of Information</h2>
      <p>We do not sell or rent your personal information. We share it only:</p>
      <ul>
        <li>With <strong>Airpay</strong> and banks, to process your payment and refunds.</li>
        <li>With service providers who host our website or send messages on our behalf, under confidentiality obligations.</li>
        <li>When required by law, court order or government authority, or to protect our rights and the safety of our users.</li>
      </ul>

      <h2>4. Data Security</h2>
      <p>
        We use reasonable security practices, including HTTPS encryption, access-restricted admin systems and secure servers, to protect
        your information. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.
      </p>

      <h2>5. Data Retention</h2>
      <p>
        We keep enrolment and payment records for as long as needed to provide our services and as required under applicable
        accounting laws. Enquiry data is retained for up to 2 years unless you ask us to delete it earlier.
      </p>

      <h2>6. Your Rights</h2>
      <p>
        You may ask to access, correct or delete your personal information, or withdraw consent for marketing messages, by contacting us
        using the details below. Some records may have to be retained for legal reasons.
      </p>

      <h2>7. Children&apos;s Privacy</h2>
      <p>
        For students under 18, enrolment and payment must be made by a parent or guardian, who provides consent for processing the
        student&apos;s information.
      </p>

      <h2>8. Third-Party Links</h2>
      <p>
        Our website may contain links to third-party websites such as Google Maps, WhatsApp and the Airpay payment page. Their privacy
        practices are governed by their own policies.
      </p>

      <h2>9. Changes to this Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. Changes will be posted on this page with a revised &quot;Last updated&quot; date.
      </p>

      <h2>10. Grievance Officer / Contact</h2>
      <p>
        If you have any questions or complaints about this policy or your personal data, please contact our Grievance Officer. We will
        respond within 30 days. See also our <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
      </p>
      <ContactBlock />
    </LegalPage>
  );
}
