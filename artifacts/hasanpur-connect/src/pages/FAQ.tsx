import { useState } from "react";
import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";
import { ChevronDown, ChevronUp } from "lucide-react";

const faqs = [
  { q: "How do I list my business on Hasanpur Connect?", a: "Click 'Add Your Business' at the top of the page or visit /register. Fill in your business details and submit. Our team will review and approve your listing within 24-48 hours." },
  { q: "Is listing my business free?", a: "Yes! Basic listings are completely free. We also offer Premium listings with additional features like priority placement, product showcase, and verified badges." },
  { q: "How long does approval take?", a: "Listings are typically reviewed and approved within 24-48 hours. You'll be notified once your listing is approved." },
  { q: "How do I buy a Premium listing?", a: "After your free listing is approved, contact us at our phone number or email to upgrade. Premium listings get priority placement in search results, a Premium badge, and the ability to showcase products." },
  { q: "How can I report incorrect information?", a: "Click the 'Report this listing' link at the bottom of any business page. You can report wrong information, closed businesses, spam, or inappropriate content. Our team reviews all reports." },
  { q: "Can I edit my business listing?", a: "Yes. Log in to your dashboard and you can edit your business details. Major changes may require re-approval by our admin team." },
  { q: "How do reviews work?", a: "Anyone can leave a review for a business. All reviews are moderated before being published. We do not tolerate fake reviews or personal attacks — see our Review Policy for full details." },
  { q: "What is the Verified badge?", a: "The Verified badge (✓) indicates that our team has verified the business information is accurate and the business is legitimate. You can contact us to request verification." },
  { q: "How do I delete my business listing?", a: "Log in to your dashboard and use the 'Delete My Listing' option. This action is permanent. Alternatively, contact us and we can help." },
  { q: "How do I contact a business?", a: "Each business page has a phone number, WhatsApp button, and/or an enquiry form. Click the appropriate button to reach them directly." },
  { q: "Is Hasanpur Connect only for Hasanpur businesses?", a: "Currently, we focus on businesses in Hasanpur and the surrounding area (Amroha district, Uttar Pradesh). We may expand in the future." },
  { q: "How do I remove or respond to a review?", a: "Business owners cannot remove reviews directly. If you believe a review violates our policy, contact us with details and we'll investigate." },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b last:border-0">
      <button
        className="w-full flex items-center justify-between py-4 text-left gap-4"
        onClick={() => setOpen(o => !o)}
      >
        <span className="font-medium">{q}</span>
        {open ? <ChevronUp className="w-4 h-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 shrink-0 text-muted-foreground" />}
      </button>
      {open && <div className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</div>}
    </div>
  );
}

export default function FAQPage() {
  useMetaTags({ title: "FAQ — Hasanpur Connect", description: "Frequently asked questions about Hasanpur Connect." });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold mb-3">Frequently Asked Questions</h1>
          <p className="text-muted-foreground">Find answers to common questions about Hasanpur Connect.</p>
        </div>

        <div className="bg-card rounded-2xl border p-6">
          {faqs.map((faq, i) => (
            <FAQItem key={i} q={faq.q} a={faq.a} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-muted-foreground mb-3">Still have questions?</p>
          <a href="/contact" className="text-primary hover:underline font-medium">Contact us →</a>
        </div>
      </div>
    </Layout>
  );
}
