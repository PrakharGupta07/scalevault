import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata = { title: "Terms of Service — ScaleVault" };

export default function TermsPage() {
  return (
    <PolicyLayout title="Terms of Service" updated="24 August 2026">
      <p>
        These Terms of Service (&ldquo;Terms&rdquo;) govern your use of the
        ScaleVault website and your purchase of products from ScaleVault, a
        sole proprietorship business registered in India (&ldquo;ScaleVault&rdquo;,
        &ldquo;we&rdquo;, &ldquo;us&rdquo;). By placing an order or using this
        site, you agree to these Terms.
      </p>

      <h2>1. About Us</h2>
      <p>
        ScaleVault is operated as a sole proprietorship.
        <br />
        Registered address: [Your registered business address]
        <br />
        Contact: <a href="mailto:support@scalevault.in">support@scalevault.in</a> ·
        [Your support phone number]
        <br />
        GSTIN (if registered): [Your GSTIN, or remove this line if unregistered]
      </p>

      <h2>2. Products</h2>
      <p>
        We sell diecast and collectible model cars. Product photography and
        descriptions are provided for reference; minor variations in paint,
        packaging, or finish between batches may occur, as is standard for
        collectible items. Limited-edition items are sold subject to
        availability and may sell out permanently.
      </p>

      <h2>3. Orders &amp; Pricing</h2>
      <p>
        All prices are listed in Indian Rupees (₹) and are inclusive of
        applicable taxes unless stated otherwise. We reserve the right to
        cancel any order in cases of pricing errors, stock unavailability, or
        suspected fraudulent activity — in which case any payment already
        made will be refunded in full.
      </p>

      <h2>4. Shipping</h2>
      <p>
        We currently ship only within India. Orders are dispatched after
        being sourced and packed, with delivery typically within 7–9
        business days of order confirmation. See our{" "}
        <a href="/policies/shipping-returns">Shipping &amp; Returns Policy</a>{" "}
        for full details, including shipping charges.
      </p>

      <h2>5. Payments</h2>
      <p>
        Payments are processed securely through Razorpay. ScaleVault does
        not store your card, UPI, or banking details on its own servers.
      </p>

      <h2>6. Returns &amp; Refunds</h2>
      <p>
        Returns are accepted only for items that arrive damaged or
        incorrect, subject to the conditions in our{" "}
        <a href="/policies/shipping-returns">Shipping &amp; Returns Policy</a>.
      </p>

      <h2>7. Intellectual Property</h2>
      <p>
        All content on this site — including text, graphics, and the
        ScaleVault name and branding — is the property of ScaleVault unless
        otherwise noted, and may not be reproduced without permission.
        References to third-party vehicle manufacturers or liveries are for
        descriptive purposes only.
      </p>

      <h2>8. Limitation of Liability</h2>
      <p>
        ScaleVault is not liable for indirect or consequential losses arising
        from the use of this website or the products sold, to the maximum
        extent permitted by Indian law.
      </p>

      <h2>9. Governing Law</h2>
      <p>
        These Terms are governed by the laws of India. Any disputes shall be
        subject to the exclusive jurisdiction of the courts at [Your city],
        India.
      </p>

      <h2>10. Contact</h2>
      <p>
        Questions about these Terms can be sent to{" "}
        <a href="mailto:support@scalevault.in">support@scalevault.in</a>.
      </p>
    </PolicyLayout>
  );
}
