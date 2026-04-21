// src/pages/privacy.tsx
// UK GDPR-compliant privacy notice for the portfolio site.
// Set NEXT_PUBLIC_ARTIST_EMAIL and NEXT_PUBLIC_HOSTING_PROVIDER in .env before deploying.

const ARTIST_EMAIL      = process.env.NEXT_PUBLIC_ARTIST_EMAIL      || "hello@example.com";
const HOSTING_PROVIDER  = process.env.NEXT_PUBLIC_HOSTING_PROVIDER  || "the hosting provider";

export default function PrivacyPage() {
  const lastUpdated = "April 2026";

  return (
    <section style={{ maxWidth: "680px" }}>
      <h1 style={{ margin: "0 0 0.5rem" }}>Privacy Policy</h1>
      <p style={{ margin: "0 0 2.5rem", fontSize: "0.875rem" }}>
        Last updated: {lastUpdated}
      </p>

      <div style={{ display: "grid", gap: "2rem" }}>

        <div>
          <h2 style={{ margin: "0 0 0.75rem" }}>Who we are</h2>
          <p style={{ margin: 0 }}>
            This is the personal portfolio website of an independent illustrator. The data
            controller for any personal data collected through this site is the artist. For
            any data-related enquiries, please email{" "}
            <a href={`mailto:${ARTIST_EMAIL}`}>{ARTIST_EMAIL}</a>.
          </p>
        </div>

        <div>
          <h2 style={{ margin: "0 0 0.75rem" }}>What we collect and why</h2>
          <p style={{ margin: "0 0 0.75rem" }}>
            The only personal data collected through this site is submitted via the contact
            form. When you send a message, we store:
          </p>
          <ul className="text-muted" style={{ margin: "0 0 0.75rem", paddingLeft: "1.5rem" }}>
            <li>Your name</li>
            <li>Your email address</li>
            <li>The message you wrote</li>
          </ul>
          <p style={{ margin: 0 }}>
            This data is collected solely to respond to your enquiry. The legal basis
            for processing is <strong>legitimate interest</strong> — you contacted us, and
            we have a legitimate interest in being able to reply.
          </p>
        </div>

        <div>
          <h2 style={{ margin: "0 0 0.75rem" }}>How long we keep it</h2>
          <p style={{ margin: 0 }}>
            Contact submissions are kept for up to 12 months from the date of receipt, or
            until the enquiry has been resolved and the record is no longer needed —
            whichever comes first. We do not retain personal data for longer than
            necessary.
          </p>
        </div>

        <div>
          <h2 style={{ margin: "0 0 0.75rem" }}>Who we share it with</h2>
          <p style={{ margin: 0 }}>
            Your data is not sold, shared, or disclosed to any third parties. The site is
            hosted by {HOSTING_PROVIDER}, whose servers process requests and store the
            database file. No data is shared with advertising networks, analytics
            providers, or any other external services. This site does not use tracking
            cookies, analytics scripts, or any third-party embeds.
          </p>
        </div>

        <div>
          <h2 style={{ margin: "0 0 0.75rem" }}>Cookies</h2>
          <p style={{ margin: 0 }}>
            This site uses a single, strictly necessary session cookie for the admin
            panel only. It is not set for regular visitors. No marketing, analytics,
            or tracking cookies are used. A cookie consent banner is therefore not
            required.
          </p>
        </div>

        <div>
          <h2 style={{ margin: "0 0 0.75rem" }}>Your rights</h2>
          <p style={{ margin: "0 0 0.75rem" }}>
            Under UK GDPR you have the right to:
          </p>
          <ul className="text-muted" style={{ margin: "0 0 0.75rem", paddingLeft: "1.5rem" }}>
            <li>Access the personal data we hold about you</li>
            <li>Request correction of inaccurate data</li>
            <li>Request deletion of your data</li>
            <li>Object to processing</li>
          </ul>
          <p style={{ margin: 0 }}>
            To exercise any of these rights, email{" "}
            <a href={`mailto:${ARTIST_EMAIL}`}>{ARTIST_EMAIL}</a>. We will respond within
            30 days. If you are unhappy with how your data has been handled, you have the
            right to lodge a complaint with the{" "}
            <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">
              Information Commissioner&apos;s Office (ICO)
            </a>.
          </p>
        </div>

        <div>
          <h2 style={{ margin: "0 0 0.75rem" }}>Changes to this policy</h2>
          <p style={{ margin: 0 }}>
            If we make material changes to this policy, the &quot;last updated&quot; date at the top
            of this page will be revised. We recommend checking this page occasionally.
          </p>
        </div>

      </div>
    </section>
  );
}
