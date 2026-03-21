import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMeta from "@/components/PageMeta";

const TermsOfService = () => (
  <div className="min-h-screen bg-background">
    <PageMeta title="Terms of Service" description="Read Snapzera's terms of service." />
    <Navbar />

    <section className="pt-24 pb-16">
      <div className="container max-w-3xl">
        <Link to="/Home" className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Terms of Service</h1>
        <p className="font-body text-sm text-muted-foreground mb-8">Last updated: March 21, 2026</p>

        <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 font-body text-sm text-muted-foreground leading-relaxed">
          <section>
            <h2 className="font-display text-lg font-semibold text-foreground mt-0">1. Acceptance of Terms</h2>
            <p>By accessing or using Snapzera ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, you may not use the Platform.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">2. Description of Service</h2>
            <p>Snapzera is a marketplace platform that connects clients with professional photographers across India. We facilitate discovery, communication, and booking between parties but are not a party to the agreements between clients and photographers.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">3. User Accounts</h2>
            <p>You must provide accurate information when creating an account. You are responsible for maintaining the confidentiality of your credentials and for all activities under your account. You must be at least 18 years old to use the Platform.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">4. User Conduct</h2>
            <p>You agree not to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Upload content that is illegal, harmful, or infringes on intellectual property rights</li>
              <li>Impersonate another person or entity</li>
              <li>Use the Platform for spam, harassment, or fraudulent activities</li>
              <li>Attempt to gain unauthorized access to other accounts or systems</li>
              <li>Interfere with or disrupt the Platform's infrastructure</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">5. Content Ownership</h2>
            <p>Photographers retain ownership of their uploaded content. By posting content on Snapzera, you grant us a non-exclusive, worldwide license to display, distribute, and promote your content on the Platform.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">6. Bookings & Payments</h2>
            <p>All bookings are agreements between the client and the photographer. Snapzera is not responsible for the quality, timeliness, or outcome of photography services. Payment terms are determined between the parties involved.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">7. Limitation of Liability</h2>
            <p>Snapzera is provided "as is" without warranties of any kind. We are not liable for any indirect, incidental, or consequential damages arising from your use of the Platform.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">8. Termination</h2>
            <p>We reserve the right to suspend or terminate your account at our discretion if you violate these Terms or engage in activities harmful to the Platform or its users.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">9. Changes to Terms</h2>
            <p>We may update these Terms from time to time. Continued use of the Platform after changes constitutes acceptance of the updated Terms.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">10. Contact</h2>
            <p>For questions about these Terms, contact us at <span className="text-primary">support@snapzera.com</span>.</p>
          </section>
        </div>
      </div>
    </section>

    <Footer />
  </div>
);

export default TermsOfService;
