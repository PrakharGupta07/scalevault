import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata = { title: "Privacy Policy — ScaleVault" };

export default function PrivacyPage() {
  return (
    <PolicyLayout title="Privacy Policy" updated="24 August 2026">
      <p>
        ScaleVault (&ldquo;we&rdquo;, &ldquo;us&rdquo;) respects your
        privacy. This policy explains what information we collect, why we
        collect it, and how we protect it.
      </p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li>Account details: name, email, and password (encrypted) when you sign up.</li>
        <li>Order details: shipping address, phone number, and items purchased.</li>
        <li>Payment information: handled entirely by Razorpay — we never see or store your card, UPI, or bank details.</li>
        <li>Usage data: pages visited and interactions, collected via Google Analytics (GA4), to help us improve the site.</li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To process and deliver your orders.</li>
        <li>To communicate order updates, and respond to support requests.</li>
        <li>To improve our product catalog and website experience.</li>
        <li>To meet legal and tax obligations.</li>
      </ul>

      <h2>3. Sharing of Information</h2>
      <p>
        We share information only with the service providers needed to run
        ScaleVault: Razorpay (payments), our courier/logistics partners
        (delivery), Supabase (secure database and account hosting), and
        Google Analytics (site usage). We do not sell your personal data to
        third parties.
      </p>

      <h2>4. Cookies &amp; Analytics</h2>
      <p>
        We use Google Analytics (GA4) to understand how visitors use our
        site. This may set cookies in your browser. You can disable cookies
        in your browser settings, though some site features may not work as
        intended.
      </p>

      <h2>5. Data Security</h2>
      <p>
        We use industry-standard measures — including encrypted connections
        and access-controlled databases — to protect your information.
        Payment processing is fully handled by Razorpay under its own
        PCI-DSS compliant infrastructure.
      </p>

      <h2>6. Your Rights</h2>
      <p>
        You may request access to, correction of, or deletion of your
        personal data by contacting{" "}
        <a href="mailto:support@scalevault.in">support@scalevault.in</a>.
        Order records may be retained as required for tax and accounting
        purposes even after a deletion request.
      </p>

      <h2>7. Children&rsquo;s Privacy</h2>
      <p>
        ScaleVault is not directed at children under 18. We do not knowingly
        collect data from minors.
      </p>

      <h2>8. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. Changes will be
        posted on this page with an updated revision date.
      </p>

      <h2>9. Contact</h2>
      <p>
        For privacy questions, contact{" "}
        <a href="mailto:support@scalevault.in">support@scalevault.in</a>.
      </p>
    </PolicyLayout>
  );
}
