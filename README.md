# ShristiCodex — Digital Solutions

Lightweight, production-ready public marketing and lead-generation website for **ShristiCodex**, built with **React + TypeScript + Vite** and **Node.js serverless API routes** (deployable out-of-the-box on **Vercel** or **Netlify**).

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your `RESEND_API_KEY` (optional in local dev — without it, `/api/enquiry` logs a dry-run summary).
3. Start Vite dev server:
   bash
   npm run dev
   ```
4. Type-check & build for production:
   ```bash
   npm run typecheck
   npm run build
   ```

## Deployment

### Vercel
1. Import this repository in Vercel.
2. Framework preset: **Vite** (build command `npm run build`, output directory `dist`).
3. Add environment variables (`RESEND_API_KEY`, `RESEND_FROM`, `CONTACT_RECIPIENT`, `VITE_WHATSAPP_NUMBER`).
4. `/api/enquiry` is automatically deployed as a Vercel Serverless Function.

### Cloudflare Pages
1. Connect this GitHub repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Build command: `npm run build`, Build output directory: `dist`.
3. Add environment variables (`RESEND_API_KEY`, `RESEND_FROM`, `CONTACT_RECIPIENT`, `VITE_WHATSAPP_NUMBER`) in **Settings → Environment variables**.
4. `functions/api/enquiry.ts` and `public/_headers` handle `/api/enquiry` and security headers automatically.

### Netlify
1. Import this repository in Netlify.
2. `netlify.toml` configures `npm run build`, `dist`, `netlify/functions`, and the `/api/enquiry` rewrite automatically.
3. Add the same environment variables in Netlify Site Settings.
