import { PolicyLayout } from "@/components/layout/PolicyLayout";

export const metadata = { title: "Shipping & Returns — ScaleVault" };

export default function ShippingReturnsPage() {
  return (
    <PolicyLayout title="Shipping &amp; Returns Policy" updated="24 August 2026">
      <h2>Shipping</h2>
      <ul>
        <li>We currently ship within India only.</li>
        <li>Free shipping on orders over ₹799. A flat ₹49 shipping fee applies to orders below that.</li>
        <li>
          Because many of our collectible cars are sourced after your order
          is placed, delivery typically takes 7–9 business days from order
          confirmation. Estimated delivery dates are shown at checkout and
          may vary by location.
        </li>
        <li>You&rsquo;ll receive tracking details by email/SMS once your order ships.</li>
        <li>Please ensure your address and pincode are accurate — we are not responsible for delays caused by incorrect address details.</li>
      </ul>

      <h2>Returns &amp; Refunds</h2>
      <p>
        Diecast and collectible items are treated as final sale once
        delivered in good condition, given their collectible nature. We do
        not accept returns for change of mind. We do, however, stand fully
        behind the condition of what we ship:
      </p>
      <ul>
        <li>
          If your item arrives <strong>damaged, defective, or incorrect</strong>,
          you are eligible for a full refund or replacement.
        </li>
        <li>
          <strong>Unboxing video required:</strong> to claim a damage or
          mismatch refund, you must provide an unedited, continuous video of
          the sealed package being opened for the first time, clearly
          showing the damage or issue. Claims without unboxing video proof
          cannot be processed — this protects both you and us from disputes.
        </li>
        <li>
          Claims must be raised within <strong>7 days</strong> of delivery,
          by emailing{" "}
          <a href="mailto:support@scalevault.in">support@scalevault.in</a>{" "}
          with your order number and the unboxing video.
        </li>
        <li>
          Once approved, refunds are issued to your original payment method
          via Razorpay within 5–7 business days.
        </li>
      </ul>

      <h2>Order Cancellations</h2>
      <p>
        Orders can be cancelled free of charge before they are marked
        &ldquo;Shipped&rdquo; in your account. Once shipped, an order cannot
        be cancelled — please refer to the returns process above instead.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about a shipment or return? Reach us at{" "}
        <a href="mailto:support@scalevault.in">support@scalevault.in</a>.
      </p>
    </PolicyLayout>
  );
}
