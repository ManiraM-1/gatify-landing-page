import { CONTACT_EMAIL, WAITLIST_OPEN } from '../contact'
import { ContactLink } from '../layout/ContactLink'
import { LegalLayout } from '../layout/LegalLayout'

export function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="December 30, 2026">
      <section>
        <h2>Overview</h2>
        <p>
          This website introduces Gatify ("Gatify", "we", "us", or "our"), an app for gated communities that is still being
          built and tested. This policy explains what happens to your information when you visit.
        </p>
      </section>

      <section>
        <h2>Information We Collect</h2>
        {WAITLIST_OPEN ? (
          <p>
            The waitlist form asks for your name, your email address and what describes you, such as resident or property
            manager. The website doesn't save them. The form opens your own email app with the message ready, and we receive
            your details only if you send that email.
          </p>
        ) : (
          <p>
            We don't ask for any personal information on this website. There is no account to create, and the waitlist isn't
            open yet.
          </p>
        )}
        <p>
          The demo runs in your browser with made-up people and a made-up society. What you tap there isn't sent to us, and it
          is gone when you close or reload the page.
        </p>
      </section>

      {WAITLIST_OPEN && (
        <section>
          <h2>How We Use Your Email</h2>
          <p>
            We use the details in your email to write to you about Gatify. You can ask us to correct or delete them at any time
            by writing to <ContactLink />.
          </p>
        </section>
      )}

      <section>
        <h2>Cookies and Tracking</h2>
        <p>We don't use cookies, analytics scripts or advertising trackers on this website.</p>
      </section>

      <section>
        <h2>Other Services</h2>
        <p>
          The founder video is hosted by YouTube. It loads only when you press play, and YouTube's own privacy policy applies
          from then on.
        </p>
        <p>
          The service that hosts this website receives technical details, such as your IP address, when it sends the pages to
          your browser.
        </p>
      </section>

      <section>
        <h2>Children's Privacy</h2>
        <p>This website is not directed at children under 18.</p>
      </section>

      <section>
        <h2>Changes to This Policy</h2>
        <p>
          We may update this policy as Gatify and this website change. We'll update the "Last updated" date above whenever we do.
        </p>
      </section>

      <section>
        <h2>Contact Us</h2>
        {CONTACT_EMAIL ? (
          <p>
            Questions about this policy? Email us at <ContactLink />.
          </p>
        ) : (
          <p>We don't have a public contact address yet. It will appear here before the waitlist opens.</p>
        )}
      </section>
    </LegalLayout>
  )
}
