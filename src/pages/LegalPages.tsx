import { AmbientAurora, Reveal } from '../components/MotionPrimitives';
import { SITE } from '../data/site';
import { usePageSeo } from '../utils/seo';

export function PrivacyPolicyPage() {
  usePageSeo({
    title: 'Privacy Policy',
    description: `Privacy Policy for ${SITE.brandName}. How we handle enquiry and contact information.`,
    path: '/privacy-policy',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid" style={{ paddingBottom: 48 }}>
        <AmbientAurora variant="hero" />
        <div className="container">
          <Reveal>
            <span className="eyebrow eyebrow-dark">Legal</span>
            <h1 className="display-lg" style={{ marginTop: 16, color: '#ffffff' }}>
              Privacy Policy
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container prose-container">
          <p>
            {SITE.brandName} respects your privacy. This policy explains what information we collect when you submit
            an enquiry on our website and how we use it.
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            When you submit our Request a Quote or Contact form, we collect the details you provide—such as your name,
            email address, phone/WhatsApp number, business name, and project description. We do not use invasive
            tracking cookies or sell personal data.
          </p>

          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To review your project requirements and respond to your enquiry.</li>
            <li>To prepare project scopes, timelines, and custom quotes.</li>
            <li>To communicate via email or WhatsApp regarding your request.</li>
          </ul>

          <h2>3. Data Retention &amp; Security</h2>
          <p>
            Enquiry details are delivered directly to our business inbox ({SITE.email}) solely for client
            communication. You may request deletion of your enquiry correspondence at any time by emailing{' '}
            <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent-blue-deep)' }}>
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
    title: 'Terms of Service',
    description: `Terms of Service for ${SITE.brandName}.`,
    path: '/terms',
  });

  return (
    <>
      <section className="section-dark page-hero tech-grid" style={{ paddingBottom: 48 }}>
        <AmbientAurora variant="hero" />
        <div className="container">
          <Reveal>
            <span className="eyebrow eyebrow-dark">Legal</span>
            <h1 className="display-lg" style={{ marginTop: 16, color: '#ffffff' }}>
              Terms of Service
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container prose-container">
          <p>
            By accessing the {SITE.brandName} website, you agree to these general terms. Specific project engagements
            are governed by the written scope and milestone agreement shared prior to project kickoff.
          </p>

          <h2>1. Quotes &amp; Project Scope</h2>
          <p>
            All project quotes are based on the agreed written scope. Additional features or scope changes requested
            after approval are estimated and approved separately before work begins.
          </p>

          <h2>2. Consultations &amp; Availability</h2>
          <p>
            Our standard operating hours are {SITE.businessHours}. {SITE.availabilityNote}
          </p>

          <h2>3. Intellectual Property</h2>
          <p>
            Upon full payment of agreed project milestones, clients retain ownership of their custom deliverables,
            domain, and hosting accounts as outlined in the project agreement.
          </p>
        </div>
      </section>
    </>
  );
}
