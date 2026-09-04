import React from 'react';
import LegalPageLayout from '@/components/LegalPageLayout';

const PrivacyPolicy = () => {
  return (
    <LegalPageLayout title="Privacy Policy" lastUpdated="September 4, 2026">
      <section>
        <h2>Overview</h2>
        <p>
          Gatify ("Gatify", "we", "us", or "our") operates gatify.in, a pre-launch website where
          visitors can join our waitlist to be notified about our upcoming AI-powered platform for
          gated communities. This Privacy Policy explains what information we collect through this
          website and how we use it.
        </p>
      </section>

      <section>
        <h2>Information We Collect</h2>
        <p>
          When you join our waitlist, we ask for the name, email address, and "interest type" (e.g.
          resident, property manager, developer) that you choose to provide. We do not currently use
          cookies, analytics scripts, or advertising trackers on this website.
        </p>
      </section>

      <section>
        <h2>How We Use Your Information</h2>
        <p>We use the information you provide to:</p>
        <ul>
          <li>Contact you with updates about Gatify's launch and progress</li>
          <li>Understand who is interested in our upcoming platform</li>
        </ul>
        <p>
          We do not sell, rent, or trade your personal information to third parties for marketing
          purposes.
        </p>
      </section>

      <section>
        <h2>How We Store Your Information</h2>
        <p>
          At this stage, waitlist submissions are sent directly to our team email address
          (hello@gatify.in) and are not stored in a separate database. As we build out our product
          and supporting infrastructure, this policy will be updated to reflect any changes to how
          we store or process your information, and we will highlight material changes to visitors.
        </p>
      </section>

      <section>
        <h2>Data Retention</h2>
        <p>
          We retain the information you submit for as long as reasonably necessary to keep you
          informed about Gatify, or until you ask us to delete it.
        </p>
      </section>

      <section>
        <h2>Your Rights</h2>
        <p>
          You can ask us to access, correct, or delete the information you've provided at any time
          by emailing <a href="mailto:hello@gatify.in">hello@gatify.in</a>. If you are located in
          India, you have rights under the Digital Personal Data Protection Act, 2023, including the
          right to withdraw consent and request erasure of your personal data.
        </p>
      </section>

      <section>
        <h2>Children's Privacy</h2>
        <p>
          This website is not directed at children under 18, and we do not knowingly collect
          information from them.
        </p>
      </section>

      <section>
        <h2>Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy as our product and website evolve. We'll update the
          "Last updated" date above whenever we make changes.
        </p>
      </section>

      <section>
        <h2>Contact Us</h2>
        <p>
          Questions about this policy? Email us at{' '}
          <a href="mailto:hello@gatify.in">hello@gatify.in</a>.
        </p>
      </section>
    </LegalPageLayout>
  );
};

export default PrivacyPolicy;
