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
}

export interface EnquiryResult {
  status: number;
  body: {
    ok: boolean;
    whatsappUrl?: string;
    error?: string;
  };
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size > 1000) {
    ipHits.clear();
  }
  const entry = ipHits.get(ip);
  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > RATE_LIMIT_MAX;
}

function clean(value: unknown, maxLen = 1000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface EnquiryEnv {
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
  CONTACT_RECIPIENT?: string;
  VITE_WHATSAPP_NUMBER?: string;
}

export async function processEnquiry(
  payload: EnquiryPayload,
  clientIp = 'unknown',
  env?: EnquiryEnv
): Promise<EnquiryResult> {
  // Honeypot check: silently accept bots without sending email
  if (clean(payload.website, 200).length > 0) {
    return { status: 200, body: { ok: true } };
  }

  if (isRateLimited(clientIp)) {
    return {
      status: 429,
      body: { ok: false, error: 'Too many requests. Please wait a minute or message us on WhatsApp.' },
    };
  }

  const formType = payload.formType === 'contact' ? 'contact' : 'quote';
  const name = clean(payload.name, 120);
  const email = clean(payload.email, 160);
  const phone = clean(payload.phone, 40);
  const consent = payload.consent === true;

  if (!name || !email || !phone) {
    return { status: 400, body: { ok: false, error: 'Name, email, and phone/WhatsApp number are required.' } };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { status: 400, body: { ok: false, error: 'Please provide a valid email address.' } };
  }

  if (!consent) {
    return { status: 400, body: { ok: false, error: 'Privacy consent is required.' } };
  }

  const procEnv: EnquiryEnv = typeof process !== 'undefined' ? (process.env as EnquiryEnv) : {};
  const whatsappNumber = (env?.VITE_WHATSAPP_NUMBER || procEnv.VITE_WHATSAPP_NUMBER || '919265150356').replace(/[^\d]/g, '');
  const recipient = env?.CONTACT_RECIPIENT || procEnv.CONTACT_RECIPIENT || 'shristicodexpvt@gmail.com';
  const resendApiKey = env?.RESEND_API_KEY || procEnv.RESEND_API_KEY;
  const fromAddress = env?.RESEND_FROM || procEnv.RESEND_FROM || 'ShristiCodex Website <onboarding@resend.dev>';

  let subjectLine = '';
  let textBody = '';
  let waSummary = '';

  if (formType === 'quote') {
    const businessName = clean(payload.businessName, 140);
    const projectType = clean(payload.projectType, 80) || 'Not specified';
    const budget = clean(payload.budget, 80) || 'Not specified';
    const timeline = clean(payload.timeline, 80) || 'Not specified';
    const referenceUrl = clean(payload.referenceUrl, 300);
    const description = clean(payload.description, 2500);

    if (!description) {
      return { status: 400, body: { ok: false, error: 'Please include a short project description.' } };
    }

    subjectLine = `[New Quote] ${projectType} — ${name}${businessName ? ` (${businessName})` : ''}`;
    textBody = [
      `New Project Quote Request`,
      `---------------------------`,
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
      description,
    ].join('\n');

    waSummary = [
      `Hi ShristiCodex! I just submitted a quote enquiry:`,
      `Name: ${name}`,
      `Project: ${projectType}`,
      `Budget: ${budget}`,
      `Timeline: ${timeline}`,
    ].join('\n');
  } else {
    const enquiryType = clean(payload.enquiryType, 80) || 'General';
    const subject = clean(payload.subject, 160);
    const message = clean(payload.message, 2500);

    if (!subject || !message) {
      return { status: 400, body: { ok: false, error: 'Subject and message are required.' } };
    }

    subjectLine = `[Contact: ${enquiryType}] ${subject} — ${name}`;
    textBody = [
      `New Contact Message`,
      `-------------------`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone / WhatsApp: ${phone}`,
      `Enquiry Type: ${enquiryType}`,
      `Subject: ${subject}`,
      ``,
      `Message:`,
      message,
    ].join('\n');

    waSummary = [
      `Hi ShristiCodex! I just sent a message via your website:`,
      `Name: ${name}`,
      `Topic: ${enquiryType} — ${subject}`,
    ].join('\n');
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
        html: `<pre style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; white-space: pre-wrap; line-height: 1.5;">${escapeHtml(textBody)}</pre>`,
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text().catch(() => '');
      console.error('Resend API error:', emailRes.status, errText);
      return {
        status: 502,
        body: { ok: false, error: 'Email delivery failed. Please message us directly on WhatsApp.' },
      };
    }
  } else {
    // Graceful fallback when RESEND_API_KEY is not configured in local dev
    console.info('[ShristiCodex Enquiry - Dry Run (no RESEND_API_KEY set)]', { subjectLine, textBody });
  }

  return {
    status: 200,
    body: { ok: true, whatsappUrl },
  };
}
