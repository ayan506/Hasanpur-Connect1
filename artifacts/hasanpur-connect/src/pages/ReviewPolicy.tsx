import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";

export default function ReviewPolicyPage() {
  useMetaTags({ title: "Review Policy — Hasanpur Connect", description: "Review and rating policy for Hasanpur Connect." });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Review Policy</h1>
        <p className="text-muted-foreground mb-8">Last updated: June 2025</p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-bold mb-3">Who Can Review</h2>
            <p className="text-muted-foreground leading-relaxed">Anyone can leave a review for a business on Hasanpur Connect. You do not need to create an account. However, we encourage you to only review businesses you have actually visited or used their services. Fake reviews undermine the trust of our community.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">Review Guidelines</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li><strong className="text-foreground">Be honest:</strong> Share your genuine experience. Only review businesses you have actually used.</li>
              <li><strong className="text-foreground">Be specific:</strong> Mention what you liked or didn't like. Specific details help other customers and businesses.</li>
              <li><strong className="text-foreground">No personal attacks:</strong> Criticize the business, not individuals. Reviews containing personal insults will be removed.</li>
              <li><strong className="text-foreground">No fake reviews:</strong> Do not write fake positive reviews for businesses you're affiliated with, or fake negative reviews for competitors.</li>
              <li><strong className="text-foreground">No spam:</strong> Reviews should be relevant to the business. Spam, promotional content, or irrelevant material will be removed.</li>
              <li><strong className="text-foreground">No inappropriate content:</strong> Reviews must not contain hate speech, profanity, or illegal content.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">Review Moderation</h2>
            <p className="text-muted-foreground leading-relaxed">All reviews are moderated before being published. Our team reviews each submission for compliance with these guidelines. We aim to approve reviews within 24-48 hours. Reviews that violate our policy will be rejected or removed.</p>
            <p className="text-muted-foreground leading-relaxed mt-2">We reserve the right to remove any review that we believe is fake, inappropriate, or violates these guidelines, at our sole discretion.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">How to Report a Review</h2>
            <p className="text-muted-foreground leading-relaxed">If you believe a review violates our policy, please contact us through our <a href="/contact" className="text-primary hover:underline">Contact page</a> with the business name and details of the review you wish to report. We investigate all reports and take appropriate action.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">Business Owner Response</h2>
            <p className="text-muted-foreground leading-relaxed">Business owners cannot remove reviews. If you are a business owner and believe a review is false or violates our policy, contact us and we will investigate. We may remove reviews that clearly violate our guidelines after investigation.</p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
