import Layout from "@/components/layout/Layout";
import { useMetaTags } from "@/hooks/use-meta-tags";

export default function PrivacyPolicyPage() {
  useMetaTags({ title: "Privacy Policy — Hasanpur Connect", description: "Privacy policy for Hasanpur Connect." });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground mb-8">Last updated: June 2025</p>

        <div className="prose prose-slate dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-xl font-bold mb-3">1. Information We Collect</h2>
            <p className="text-muted-foreground leading-relaxed">We collect information you provide directly to us when you create a business listing, submit an enquiry, or contact us. This includes your name, email address, phone number, business name, and business details.</p>
            <p className="text-muted-foreground leading-relaxed mt-2">We also automatically collect certain information when you use our website, including your IP address, browser type, referring URLs, and pages visited. This information is collected through cookies and similar tracking technologies.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">2. How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>To create and manage your business listing</li>
              <li>To respond to your enquiries and provide customer support</li>
              <li>To improve our services and user experience</li>
              <li>To send relevant notifications about your listing</li>
              <li>To analyze website traffic and usage patterns</li>
              <li>To prevent fraud and ensure the security of our platform</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">3. Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">We use cookies to enhance your browsing experience, analyze site traffic, and understand where our visitors come from. By using our website, you consent to our use of cookies in accordance with this policy. You can control cookie settings through your browser preferences.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">4. Information Sharing</h2>
            <p className="text-muted-foreground leading-relaxed">We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except where required by law. Business listing information (name, address, phone, etc.) is publicly visible as part of our directory service — this is the core purpose of the platform.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">5. Data Security</h2>
            <p className="text-muted-foreground leading-relaxed">We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet is 100% secure.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">6. Your Rights</h2>
            <p className="text-muted-foreground leading-relaxed">You have the right to access, correct, or delete your personal information. You may also request that we stop processing your data for certain purposes. To exercise these rights, contact us at the details provided on our Contact page.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-3">7. Contact for Privacy Concerns</h2>
            <p className="text-muted-foreground leading-relaxed">If you have any questions about this Privacy Policy or our data practices, please contact us through our <a href="/contact" className="text-primary hover:underline">Contact page</a>.</p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
