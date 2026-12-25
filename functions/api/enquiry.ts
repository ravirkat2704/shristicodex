import { processEnquiry, type EnquiryEnv, type EnquiryPayload } from '../../api/_enquiryHandler';

interface CloudflareContext {
  request: Request;
  env: EnquiryEnv;
}

export async function onRequestPost(context: CloudflareContext): Promise<Response> {
  const { request, env } = context;
  const clientIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for') ||
    'unknown';

  let payload: EnquiryPayload = {};
  try {
    payload = (await request.json()) as EnquiryPayload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const result = await processEnquiry(payload, clientIp, env);
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS',
    },
  });
}
