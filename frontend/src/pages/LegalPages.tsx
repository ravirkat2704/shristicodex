import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { SITE } from '../data/site';
import { usePageSeo } from '../utils/seo';

export function PrivacyPolicyPage() {
  usePageSeo({
    title: 'Privacy Policy',
    description: `Privacy Policy for ${SITE.brandName} (Udyam Registered MSME, India). How we handle enquiry and contact information.`,
    path: '/privacy-policy',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid" style={{ paddingBottom: 48 }}>
        <AmbientAurora variant="hero" />
        <div className="container">
          <Reveal>
            <span className="eyebrow eyebrow-dark">Legal · Udyam Registered MSME</span>
            <h1 className="display-lg" style={{ marginTop: 16, color: '#ffffff' }}>
              Privacy Policy
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container prose-container">
          <p>
            {SITE.brandName}, an Udyam Registered MSME operating in India, respects your privacy. This Privacy Policy
            explains what information we collect when you visit or submit an enquiry on our website and how it is
            handled in accordance with applicable Indian data-protection standards, including the Information
            Technology Act, 2000 and applicable rules thereunder.
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            When you submit our Request a Quote, Contact, or Client Review form, we collect the details you
            voluntarily provide—such as your name, email address, phone/WhatsApp number, business or project name,
            rating, and message. Submitted reviews remain private until approved by our team. For spam, rate-limit,
            and security protection, our backend also processes request IP addresses when filtering automated abuse
            or recording blocked security events. We additionally store local browser preferences (selected theme and
            language), an aggregate visit count, and standard Google Analytics (GA4) usage metrics.
          </p>

          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To review your project requirements and respond to your enquiry.</li>
            <li>To prepare written project scopes, timelines, and custom quotes.</li>
            <li>To communicate via email or WhatsApp regarding your request or ongoing service.</li>
            <li>To display approved client reviews and protect our forms against spam and abuse.</li>
          </ul>

          <h2>3. Data Sharing, Retention &amp; Security</h2>
          <p>
            We never sell, rent, or trade your personal or business details to third parties. Enquiry and review
            records are stored securely in our Cloudflare D1 database and delivered to our business inbox ({SITE.email})
            solely for client communication and service operations. Enquiry records are retained for up to 24 months
            for project follow-up and support, and Google Analytics (GA4) usage data is handled by Google under its
            privacy terms. You may request access, correction, or deletion of your records at any time by emailing{' '}
            <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent-cyan)', textDecoration: 'underline' }}>
              {SITE.email}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}

export function TermsPage() {
  usePageSeo({
    title: 'Terms & Conditions',
    description: `Terms and Conditions for ${SITE.brandName} (Udyam Registered MSME, India).`,
    path: '/terms',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid" style={{ paddingBottom: 48 }}>
        <AmbientAurora variant="hero" />
        <div className="container">
          <Reveal>
            <span className="eyebrow eyebrow-dark">Legal · Udyam Registered MSME</span>
            <h1 className="display-lg" style={{ marginTop: 16, color: '#ffffff' }}>
              Terms &amp; Conditions
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container prose-container">
          <p>
            By accessing the {SITE.brandName} website, you agree to these Terms &amp; Conditions. {SITE.brandName} is an
            Udyam Registered MSME based in India. Specific client engagements are governed by the written scope,
            milestone schedule, and commercial quote approved prior to project kickoff.
          </p>

          <h2>1. Quotes, Scope &amp; Payments</h2>
          <p>
            All project quotes are issued based on the agreed written scope. Any additional pages, integrations, or
            scope changes requested after approval are estimated and approved separately before work begins. Domain
            registrations, third-party hosting, and paid API subscriptions are billed at actuals under the client’s
            own accounts.
          </p>

          <h2>2. Consultations &amp; Business Hours</h2>
          <p>
            Our standard operating hours are {SITE.businessHours}. {SITE.availabilityNote}
          </p>

          <h2>3. Intellectual Property &amp; Handover</h2>
          <p>
            Upon full settlement of agreed project milestones, clients retain 100% ownership of their custom website
            deliverables, domain, and hosting accounts as outlined in the project scope.
          </p>

          <h2>4. Governing Law</h2>
          <p>
            These Terms &amp; Conditions and any services provided by {SITE.brandName} are governed by the laws of
            India. For any queries or grievance resolution, contact{' '}
            <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent-cyan)', textDecoration: 'underline' }}>
              {SITE.email}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
