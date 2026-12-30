# ShristiCodex — Digital Solutions

Production web application and isolated admin operations console for **ShristiCodex** (Udyam Registered MSME, India), built with React, TypeScript, Vite, and Cloudflare Workers + D1.

## Architecture

- **`frontend/`**: Public marketing & lead-generation website (`shristicodex`).
- **`backend/`**: Public Cloudflare Worker serving `/api/health`, `/api/enquiry` (Resend + D1), `/api/public/config`, `/api/reviews`, and `/api/visits`, plus `schema.sql` for Cloudflare D1.
- **`admin/`**: Completely separate Admin Portal & Worker (`shristicodex-admin`) with PBKDF2 + `HttpOnly` cookie auth, Leads CRM, Packages/Websites/2027 Festivals CMS, Reviews moderation, and Live Health & Security monitoring.

## Local Development

```powershell
npm install
npm run dev          # Public frontend
npm run dev:admin    # Admin frontend
```

## Production Builds

```powershell
npm run typecheck
npm run build        # Outputs public site to dist/
npm run build:admin  # Outputs admin console to admin/dist/
```

## Cloudflare Workers Deployment

1. **Initialize D1 Database** (one-time setup):
   ```powershell
   npx wrangler d1 create shristicodex-db
   npx wrangler d1 execute shristicodex-db --remote --file=backend/schema.sql
   ```
   Paste the `database_id` into both `wrangler.toml` and `admin/wrangler.toml`.
2. **Public Site (`shristicodex`)**:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Variables: `RESEND_API_KEY`, `RESEND_FROM`, `CONTACT_RECIPIENT`, `VITE_WHATSAPP_NUMBER` (optional `ALLOWED_ORIGINS` for custom admin domains).
   - D1 binding: `DB` -> `shristicodex-db`.
2. **Admin Console (`shristicodex-admin`)**:
   - Build command: `npm run build:admin`
   - Deploy command: `npx wrangler deploy --config admin/wrangler.toml`
   - Variables: `ADMIN_EMAIL`, `ADMIN_PASSWORD` (Secret), optional `PUBLIC_SITE_URL`.
   - D1 binding: `DB` -> `shristicodex-db`.
