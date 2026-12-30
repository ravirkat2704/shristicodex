import type { BackendEnv } from './types';
import { clean, escapeHtml, isRateLimited, verifyTurnstile } from './security';
import { ensureAllTablesAndSeeds, logSecurityEvent } from './schemaInit';

export interface EnquiryPayload {
  formType?: 'quote' | 'contact';
  name?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  projectType?: string;
  budget?: string;
  timeline?: string;
  referenceUrl?: string;
  description?: string;
  enquiryType?: string;
  subject?: string;
  message?: string;
  consent?: boolean;
  website?: string; // Honeypot
  turnstileToken?: string;
}

export interface EnquiryResult {
  status: number;
  body: {
    ok: boolean;
    referenceId?: string;
    whatsappUrl?: string;
    error?: string;
  };
}

function generateReferenceId(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(
    d.getUTCDate()
  ).padStart(2, '0')}`;
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
  return `SC-${ymd}-${suffix}`;
}

export async function processEnquiry(
  payload: EnquiryPayload,
  clientIp: string,
  env: BackendEnv
): Promise<EnquiryResult> {
  // Honeypot check: silently accept bots without storing or sending email
  if (clean(payload.website, 200).length > 0) {
    await logSecurityEvent(env.DB, 'honeypot_bot', 'low', clientIp, '/api/enquiry', 'Bot filled honeypot field');
    return { status: 200, body: { ok: true } };
  }

  if (isRateLimited(`enquiry:${clientIp}`, 5, 60_000)) {
    await logSecurityEvent(env.DB, 'rate_limit', 'medium', clientIp, '/api/enquiry', 'Exceeded 5 enquiries/min');
    return {
      status: 429,
      body: { ok: false, error: 'Too many requests. Please wait a minute or message us on WhatsApp.' },
    };
  }

  if (env.TURNSTILE_SECRET_KEY) {
    const validTurnstile = await verifyTurnstile(
      clean(payload.turnstileToken, 2048),
      clientIp,
      env.TURNSTILE_SECRET_KEY
    );
    if (!validTurnstile) {
      await logSecurityEvent(env.DB, 'turnstile_failed', 'medium', clientIp, '/api/enquiry', 'Turnstile verification failed');
      return {
        status: 400,
        body: { ok: false, error: 'Verification failed. Please refresh and try again.' },
      };
    }
  }

  const formType = payload.formType === 'contact' ? 'contact' : 'quote';
  const name = clean(payload.name, 120);
  const email = clean(payload.email, 160);
  const phone = clean(payload.phone, 40);
  const consent = payload.consent === true;

  if (!name || !email || !phone) {
    return {
      status: 400,
      body: { ok: false, error: 'Name, email, and phone/WhatsApp number are required.' },
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 400, body: { ok: false, error: 'Please provide a valid email address.' } };
  }

  if (!consent) {
    return { status: 400, body: { ok: false, error: 'Privacy consent is required.' } };
  }

  const referenceId = generateReferenceId();
  const whatsappNumber = (env.VITE_WHATSAPP_NUMBER || '919265150356').replace(/[^\d]/g, '');
  const recipient = env.CONTACT_RECIPIENT || 'shristicodexpvt@gmail.com';
  const resendApiKey = env.RESEND_API_KEY;
  const fromAddress = env.RESEND_FROM || 'ShristiCodex Website <onboarding@resend.dev>';

  let businessName = '';
  let projectType = '';
  let budget = '';
  let timeline = '';
  let referenceUrl = '';
  let enquiryType = '';
  let subject = '';
  let storedMessage = '';
  let subjectLine = '';
  let textBody = '';
  let waSummary = '';

  if (formType === 'quote') {
    businessName = clean(payload.businessName, 140);
    projectType = clean(payload.projectType, 80) || 'Not specified';
    budget = clean(payload.budget, 80) || 'Not specified';
    timeline = clean(payload.timeline, 80) || 'Not specified';
    const rawRefUrl = clean(payload.referenceUrl, 300);
    referenceUrl = /^https?:\/\//i.test(rawRefUrl) ? rawRefUrl : '';
    storedMessage = clean(payload.description, 2500);

    if (!storedMessage) {
      return { status: 400, body: { ok: false, error: 'Please include a short project description.' } };
    }

    subjectLine = `[New Quote ${referenceId}] ${projectType} — ${name}${
      businessName ? ` (${businessName})` : ''
    }`;
    textBody = [
      `New Project Quote Request (${referenceId})`,
      `-----------------------------------------`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone / WhatsApp: ${phone}`,
      `Business: ${businessName || '-'}`,
      `Project Type: ${projectType}`,
      `Budget: ${budget}`,
      `Timeline: ${timeline}`,
      `Reference URL: ${referenceUrl || '-'}`,
      ``,
      `Description:`,
      storedMessage,
    ].join('\n');

    waSummary = [
      `Hi ShristiCodex! I just submitted a quote enquiry (${referenceId}):`,
      `Name: ${name}`,
      `Project: ${projectType}`,
      `Budget: ${budget}`,
      `Timeline: ${timeline}`,
    ].join('\n');
  } else {
    enquiryType = clean(payload.enquiryType, 80) || 'General';
    subject = clean(payload.subject, 160);
    storedMessage = clean(payload.message, 2500);

    if (!subject || !storedMessage) {
      return { status: 400, body: { ok: false, error: 'Subject and message are required.' } };
    }

    subjectLine = `[Contact ${referenceId}: ${enquiryType}] ${subject} — ${name}`;
    textBody = [
      `New Contact Message (${referenceId})`,
      `----------------------------------`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone / WhatsApp: ${phone}`,
      `Enquiry Type: ${enquiryType}`,
      `Subject: ${subject}`,
      ``,
      `Message:`,
      storedMessage,
    ].join('\n');

    waSummary = [
      `Hi ShristiCodex! I just sent a message via your website (${referenceId}):`,
      `Name: ${name}`,
      `Topic: ${enquiryType} — ${subject}`,
    ].join('\n');
  }

  // Persist lead in Cloudflare D1 if bound
  let savedInDb = false;
  if (env.DB) {
    try {
      await ensureAllTablesAndSeeds(env.DB);
      await env.DB.prepare(
        `INSERT INTO leads (
          reference_id, form_type, name, email, phone,
          business_name, project_type, budget, timeline, reference_url,
          enquiry_type, subject, message, status, client_ip
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
      )
        .bind(
          referenceId,
          formType,
          name,
          email,
          phone,
          businessName,
          projectType,
          budget,
          timeline,
          referenceUrl,
          enquiryType,
          subject,
          storedMessage,
          clientIp
        )
        .run();
      savedInDb = true;
    } catch (dbErr) {
      console.error('D1 insert error:', dbErr);
    }
  }

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waSummary)}`;

  if (resendApiKey) {
    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        reply_to: email,
        subject: subjectLine,
        text: textBody,
        html: `<pre style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre-wrap; line-height: 1.5;">${escapeHtml(
          textBody
        )}</pre>`,
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text().catch(() => '');
      console.error('Resend API error:', emailRes.status, errText);
      if (savedInDb && env.DB) {
        await env.DB.prepare(
          `UPDATE leads SET notes = '[Alert: Email notification failed — check Resend logs]' WHERE reference_id = ?`
        )
          .bind(referenceId)
          .run()
          .catch(() => null);
        return {
          status: 200,
          body: { ok: true, referenceId, whatsappUrl },
        };
      }
      return {
        status: 502,
        body: {
          ok: false,
          referenceId,
          error: 'Email delivery failed. Please message us directly on WhatsApp.',
        },
      };
    }

    // Send client confirmation only when using a verified custom domain (not onboarding@resend.dev)
    if (!fromAddress.includes('onboarding@resend.dev')) {
      const confirmText = [
        `Hi ${name},`,
        ``,
        `Thank you for contacting ShristiCodex Digital Solutions.`,
        `We have received your ${formType} request (Reference ID: ${referenceId}) and will get back to you within 24 hours.`,
        ``,
        `Need a quicker reply? Message us on WhatsApp: ${whatsappUrl}`,
        ``,
        `— Team ShristiCodex`,
      ].join('\n');

      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [email],
          subject: `We received your enquiry (${referenceId}) — ShristiCodex`,
          text: confirmText,
        }),
      }).catch((err) => console.error('Client auto-reply error:', err));
    }
  } else {
    console.info('[ShristiCodex Enquiry - Dry Run (no RESEND_API_KEY set)]', {
      referenceId,
      subjectLine,
    });
  }

  return {
    status: 200,
    body: { ok: true, referenceId, whatsappUrl },
  };
}
