import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";

export default function TermsPage() {
  useMetaTags({ title: "Terms & Conditions — Hasanpur Connect", description: "Terms and conditions for using Hasanpur Connect." });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Terms &amp; Conditions</h1>
        <p className="text-muted-foreground mb-8">Last updated: June 2025</p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-bold mb-3">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">By accessing or using Hasanpur Connect, you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our service.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">2. User Responsibilities</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>You must provide accurate and truthful information when using our services</li>
              <li>You are responsible for maintaining the confidentiality of your account credentials</li>
              <li>You must not use our platform for any illegal or unauthorized purpose</li>
              <li>You must not submit false reviews, fake enquiries, or spam</li>
              <li>You must not attempt to interfere with or disrupt our services</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">3. Business Owner Responsibilities</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>You must ensure all business information is accurate and up-to-date</li>
              <li>You are solely responsible for the accuracy of your listing</li>
              <li>You must notify us of any changes to your business details</li>
              <li>You must not list businesses that do not exist or are not operational</li>
              <li>Submitting false business information may result in permanent removal</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">4. Listing Approval Policy</h2>
            <p className="text-muted-foreground leading-relaxed">All business listings are subject to review and approval by our team. We reserve the right to reject, modify, or remove any listing that violates our policies, contains false information, or is inappropriate. Approved listings may be suspended if they are found to be inaccurate or reported by the community.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">5. Premium Plan Terms</h2>
            <p className="text-muted-foreground leading-relaxed">Premium listings are paid upgrades that provide enhanced visibility and features. Premium status is valid for 30 days from activation. After expiry, the listing reverts to a free listing. Premium plans are non-transferable and cannot be applied to a different business.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">6. Refund Policy</h2>
            <p className="text-muted-foreground leading-relaxed font-medium text-foreground">No refunds after activation. Once a Premium plan is activated, no refunds will be issued under any circumstances. Please review the features carefully before purchasing.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">7. Intellectual Property</h2>
            <p className="text-muted-foreground leading-relaxed">All content on Hasanpur Connect, including logos, text, and design, is the property of Hasanpur Connect. Business owners retain ownership of their own content but grant us a license to display it on our platform.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">8. Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">Hasanpur Connect is a directory service. We are not responsible for the quality, safety, or legality of businesses listed on our platform. Users interact with businesses at their own risk. We do not endorse any particular business.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">9. Changes to Terms</h2>
            <p className="text-muted-foreground leading-relaxed">We reserve the right to modify these Terms at any time. Continued use of the service after changes constitutes acceptance of the new terms.</p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
