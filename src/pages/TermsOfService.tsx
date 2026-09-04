import React from 'react';
import LegalPageLayout from '@/components/LegalPageLayout';

const TermsOfService = () => {
  return (
    <LegalPageLayout title="Terms of Service" lastUpdated="September 4, 2026">
      <section>
        <h2>Acceptance of Terms</h2>
        <p>
          By accessing or using gatify.in (the "Site"), you agree to these Terms of Service. If you
          do not agree, please do not use the Site.
        </p>
      </section>

      <section>
        <h2>About This Site</h2>
        <p>
          Gatify is currently a pre-launch website. The Site is used to share information about our
          upcoming AI-powered platform for gated communities and to let visitors join a waitlist. We
          do not currently sell any product or service through this Site.
        </p>
      </section>

      <section>
        <h2>Use of the Site</h2>
        <p>
          You may view and use the Site for personal, non-commercial purposes. You agree not to
          misuse the Site, including by attempting to scrape, disrupt, or gain unauthorized access to
          it or its underlying systems.
        </p>
      </section>

      <section>
        <h2>Joining the Waitlist</h2>
        <p>
          Joining our waitlist does not guarantee access to our product, a specific launch date, or
          any particular features. Market figures, statistics, and timelines shown on the Site are
          estimates and forward-looking statements, and are subject to change without notice.
        </p>
      </section>

      <section>
        <h2>Intellectual Property</h2>
        <p>
          The Gatify name, logo, and all content on this Site are the property of Gatify unless
          otherwise noted, and may not be used without our prior written permission.
        </p>
      </section>

      <section>
        <h2>Third-Party Content</h2>
        <p>
          This Site may embed third-party content, such as videos hosted on YouTube. Your use of
          that content is subject to the relevant third party's own terms and privacy policy.
        </p>
      </section>

      <section>
        <h2>Disclaimer</h2>
        <p>
          The Site and its content are provided "as is" without warranties of any kind, express or
          implied. We do not guarantee the accuracy or completeness of any information, including
          market estimates, presented on the Site.
        </p>
      </section>

      <section>
        <h2>Limitation of Liability</h2>
        <p>
          To the fullest extent permitted by law, Gatify will not be liable for any indirect,
          incidental, or consequential damages arising from your use of the Site.
        </p>
      </section>

      <section>
        <h2>Governing Law</h2>
        <p>These Terms are governed by the laws of India.</p>
      </section>

      <section>
        <h2>Changes to These Terms</h2>
        <p>
          We may update these Terms from time to time. We'll update the "Last updated" date above
          whenever we make changes.
        </p>
      </section>

      <section>
        <h2>Contact Us</h2>
        <p>
          Questions about these Terms? Email us at <a href="mailto:hello@gatify.in">hello@gatify.in</a>.
        </p>
      </section>
    </LegalPageLayout>
  );
};

export default TermsOfService;
