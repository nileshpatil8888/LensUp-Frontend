import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageMeta from "@/components/PageMeta";

const PrivacyPolicy = () => (
  <div className="min-h-screen bg-background">
    <PageMeta title="Privacy Policy" description="Learn how SnapzEra collects, uses, and protects your data." />
    <Navbar />

    <section className="pt-24 pb-16">
      <div className="container max-w-3xl">
        <Link to="/Home" className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <h1 className="font-display text-3xl font-bold text-foreground mb-2">Privacy Policy</h1>
        <p className="font-body text-sm text-muted-foreground mb-8">Last updated: March 21, 2026</p>

        <div className="prose prose-sm dark:prose-invert max-w-none space-y-6 font-body text-sm text-muted-foreground leading-relaxed">
          <section>
            <h2 className="font-display text-lg font-semibold text-foreground mt-0">1. Information We Collect</h2>
            <p>We collect information you provide directly:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Account data:</strong> name, email, password, phone number, profile photo</li>
              <li><strong>Profile data:</strong> bio, location, specializations, portfolio content</li>
              <li><strong>Booking data:</strong> event details, dates, locations, messages between users</li>
              <li><strong>Usage data:</strong> pages viewed, features used, device information</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">2. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Provide, maintain, and improve the Platform</li>
              <li>Process bookings and facilitate communication between users</li>
              <li>Send service-related notifications (booking confirmations, password resets)</li>
              <li>Analyze usage patterns to improve user experience</li>
              <li>Prevent fraud and enforce our Terms of Service</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">3. Information Sharing</h2>
            <p>We do not sell your personal information. We may share data with:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Other users:</strong> your public profile, portfolio, and reviews are visible to other users</li>
              <li><strong>Service providers:</strong> trusted third parties that help us operate the Platform (hosting, email, analytics)</li>
              <li><strong>Legal requirements:</strong> when required by law, court order, or to protect our rights</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">4. Data Storage & Security</h2>
            <p>Your data is stored securely using industry-standard encryption and access controls. We use HTTPS for all communications. Passwords are hashed using BCrypt. While we take reasonable measures to protect your data, no system is 100% secure.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">5. Cookies & Local Storage</h2>
            <p>We use browser local storage to maintain your authentication session. We do not use third-party tracking cookies.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Access and download your personal data</li>
              <li>Update or correct your information via your account settings</li>
              <li>Delete your account and associated data</li>
              <li>Opt out of non-essential communications</li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">7. Data Retention</h2>
            <p>We retain your data as long as your account is active. After account deletion, we may retain certain data for legal or operational purposes for up to 90 days.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">8. Children's Privacy</h2>
            <p>SnapzEra is not intended for users under 18 years of age. We do not knowingly collect data from minors.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">9. Changes to This Policy</h2>
            <p>We may update this policy periodically. We will notify you of material changes via email or an in-app notice.</p>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold text-foreground">10. Contact</h2>
            <p>For privacy-related questions, contact us at <span className="text-primary">privacy@snapzera.com</span>.</p>
          </section>
        </div>
      </div>
    </section>

    <Footer />
  </div>
);

export default PrivacyPolicy;
