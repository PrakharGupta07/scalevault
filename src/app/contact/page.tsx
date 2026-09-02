import { ContactForm } from "@/components/ContactForm";

export const metadata = { title: "Contact — ScaleVault" };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <p className="font-display text-xs uppercase tracking-[0.25em] text-accent">
        Get in Touch
      </p>
      <h1 className="mt-1 font-display text-4xl uppercase tracking-wide text-foreground">
        Contact Us
      </h1>
      <p className="mt-4 max-w-xl text-sm text-muted">
        Questions about an order, a product, or just want to talk diecast?
        Reach out — we usually reply within 1–2 business days.
      </p>

      <div className="mt-10 grid gap-10 sm:grid-cols-2">
        <div className="space-y-1 text-sm text-foreground/80">
          <p className="font-display text-xs uppercase tracking-[0.15em] text-muted">
            Email
          </p>
          <a href="mailto:support@scalevault.in" className="text-accent hover:underline">
            support@scalevault.in
          </a>
        </div>
        <div className="space-y-1 text-sm text-foreground/80">
          <p className="font-display text-xs uppercase tracking-[0.15em] text-muted">
            Phone
          </p>
          <p>[Your support phone number]</p>
        </div>
      </div>

      <div className="mt-12 border-t border-border pt-10">
        <ContactForm />
      </div>
    </div>
  );
}
