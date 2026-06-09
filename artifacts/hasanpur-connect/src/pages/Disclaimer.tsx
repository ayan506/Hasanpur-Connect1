import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";

export default function DisclaimerPage() {
  useMetaTags({ title: "Disclaimer — Hasanpur Connect", description: "Disclaimer for Hasanpur Connect." });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Disclaimer</h1>
        <p className="text-muted-foreground mb-8">Last updated: June 2025</p>

        <div className="space-y-8">
          <section>
            <h2 className="text-xl font-bold mb-3">Information Accuracy</h2>
            <p className="text-muted-foreground leading-relaxed">While we strive to keep all information on Hasanpur Connect accurate and up-to-date, business details can change at any time. Phone numbers, addresses, hours of operation, and services offered may change without notice. We recommend confirming details directly with the business before visiting or making decisions based on their listing.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">Third-Party Businesses</h2>
            <p className="text-muted-foreground leading-relaxed">Hasanpur Connect is a directory service and we are not affiliated with, endorsed by, or responsible for any of the businesses listed on our platform. The listing of a business does not constitute an endorsement of that business, its products, or its services.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">Quality of Services</h2>
            <p className="text-muted-foreground leading-relaxed">Hasanpur Connect is not responsible for the quality, safety, or legality of the services provided by businesses listed on our platform. Reviews and ratings are provided by users and reflect their personal experiences. We do not verify the accuracy of user reviews.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">External Links</h2>
            <p className="text-muted-foreground leading-relaxed">Our platform may contain links to external websites. These links are provided for convenience only. We have no control over the content of linked sites and are not responsible for them.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">No Professional Advice</h2>
            <p className="text-muted-foreground leading-relaxed">Information on Hasanpur Connect is for general informational purposes only. It should not be construed as professional medical, legal, financial, or other professional advice. Always seek the advice of a qualified professional for specific concerns.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">Contact Us</h2>
            <p className="text-muted-foreground leading-relaxed">If you find inaccurate information about a business, please <a href="/contact" className="text-primary hover:underline">contact us</a> or use the "Report this listing" option on the business page.</p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
