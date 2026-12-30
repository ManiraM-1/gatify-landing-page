import { CONTACT_EMAIL, WAITLIST_OPEN } from '../contact'
import { ContactLink } from '../layout/ContactLink'
import { LegalLayout } from '../layout/LegalLayout'

export function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" lastUpdated="December 30, 2026">
      <section>
        <h2>Acceptance of Terms</h2>
        <p>
          By accessing or using this website (the "Site"), you agree to these Terms of Service. If you
          do not agree, please do not use the Site.
        </p>
      </section>

      <section>
        <h2>About This Site</h2>
        <p>
          Gatify is an app for gated communities that is still being built and tested. The Site
          introduces it with a working demo. The society, people and records in the demo are made up.
          We do not currently sell any product or service through this Site.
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
        <h2>The Waitlist</h2>
        <p>
          {WAITLIST_OPEN
            ? 'Joining the waitlist does not guarantee access to Gatify, a launch date, or any particular feature.'
            : 'The waitlist is not open yet, so you cannot sign up for anything through this Site.'}{' '}
          Features shown in the demo may change before launch.
        </p>
      </section>

      <section>
        <h2>Intellectual Property</h2>
        <p>
          The Gatify name and all content on this Site are the property of Gatify unless
          otherwise noted, and may not be used without our prior written permission.
        </p>
      </section>

      <section>
        <h2>Third-Party Content</h2>
        <p>
          The founder video on this Site is hosted by YouTube. Your use of that content is subject
          to YouTube's own terms and privacy policy.
        </p>
      </section>

      <section>
        <h2>Disclaimer</h2>
        <p>
          The Site and its content are provided "as is" without warranties of any kind, express or
          implied. We do not guarantee the accuracy or completeness of any information
          presented on the Site.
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
        {CONTACT_EMAIL ? (
          <p>
            Questions about these Terms? Email us at <ContactLink />.
          </p>
        ) : (
          <p>We don't have a public contact address yet. It will appear here before the waitlist opens.</p>
        )}
      </section>
    </LegalLayout>
  )
}
