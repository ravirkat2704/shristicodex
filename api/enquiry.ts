import { processEnquiry, type EnquiryPayload } from './_enquiryHandler';

interface VercelRequestLike {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : 'unknown';

  let payload: EnquiryPayload = {};
  try {
    payload = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body ?? {}) as EnquiryPayload;
  } catch {
    return res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
  }
  const result = await processEnquiry(payload, clientIp);

  return res.status(result.status).json(result.body);
}
