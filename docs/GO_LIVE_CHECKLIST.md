# NOVIQ go-live checklist

This checklist separates engineering work that can be completed in the repository from actions that require the owner's cloud accounts and production secrets.

## Current safe release mode

NOVIQ is configured for an owner-only deployment using Google OAuth email allowlisting and a server-side API proxy. Keep `AUTH_ALLOWED_EMAILS` restricted to the owner's verified Google account. Do not add public self-registration or additional users yet: backend orchestration and several data/service paths still use a process-wide `default` identity.

## Required production secrets

Configure these in the hosting provider's secret/environment manager. Never commit `.env` files or expose server secrets through `NEXT_PUBLIC_` variables.

### Frontend (Next.js)

- `AUTH_SECRET`: long random secret generated for production.
- `AUTH_GOOGLE_ID`: Google OAuth web client ID.
- `AUTH_GOOGLE_SECRET`: Google OAuth client secret.
- `AUTH_ALLOWED_EMAILS`: comma-separated owner email allowlist; initially one address.
- `API_BASE_URL`: HTTPS origin of the FastAPI service, without `/api/v1`.
- `AGENT_API_KEY`: same strong random token configured on the backend; server-side only.

### Backend (FastAPI)

- `ENVIRONMENT=production`.
- `AGENT_API_KEY`: strong random token, matching the frontend proxy secret.
- At least one model key: `GEMINI_API_KEY` or `OPENAI_API_KEY`.
- `DATABASE_URL`: managed PostgreSQL connection string with TLS/managed connector configuration appropriate to the provider.
- `ALLOWED_ORIGINS`: exact frontend production origin(s), not `*`.
- `FRONTEND_URL`: exact frontend production origin.
- `CREDENTIALS_MASTER_KEY`: strong encryption key if integrations that store credentials are enabled.

## Deployment sequence

1. Provision managed PostgreSQL and verify automated backups and a restore procedure.
2. Deploy FastAPI to Cloud Run (or an equivalent container host) with secrets injected from its secret manager.
3. Keep direct backend access protected by `AGENT_API_KEY`; do not place this token in browser-visible variables.
4. Deploy the Next.js frontend to Vercel with the frontend variables above.
5. Set the backend CORS allowlist to the exact Vercel/custom-domain origin and redeploy.
6. Verify Google sign-in, proxy authentication, health, chat, conversation history, document upload/search, web research, and sign-out in a real browser.
7. Verify PostgreSQL persistence across backend restarts/redeploys, including uploaded PDF bytes, chunks, and embeddings; test Cloud SQL backup restoration. PDF content is stored in PostgreSQL today, so a separate object store is a future scaling option rather than a current requirement.
8. Configure monitoring, error alerts, request limits, upload limits, backups, and incident contact.
9. Publish a privacy policy and terms that accurately disclose model-provider processing, data retention, and deletion behavior.

## Android / Google Play

1. Deploy the final HTTPS web origin and verify the PWA manifest, icons, and service worker on that origin.
2. Confirm the Android application ID is available and create/secure the signing key locally.
3. Build a Trusted Web Activity Android App Bundle (AAB) with Bubblewrap.
4. Publish the exact signing-certificate fingerprint in `/.well-known/assetlinks.json`.
5. Test on a physical Android device: sign-in, file picker/upload, chat streaming, navigation/back, external links, offline fallback, and session expiry.
6. Complete Play Console store listing, screenshots, feature graphic, content rating, Data safety, privacy policy, target API requirements, and internal testing.
7. Submit for Google review. Approval is determined by Google, not by the repository build.

## Release gates still open in this source snapshot

- [ ] Multi-tenant identity and authorization refactor before public registration.
- [x] Backend unit tests pass in GitHub Actions with the configured PostgreSQL test service.
- [x] Frontend lint, 78 Jest tests, and production build pass in GitHub Actions.
- [x] Production dependency audit gate (`npm audit --omit=dev --audit-level=high`) passes; development/test dependency advisories remain under maintenance.
- [ ] Verify Cloud SQL backup/restore and PDF persistence in the deployed environment.
- [ ] Production deployment and live smoke tests.
- [ ] Privacy/legal documents and Play Console declarations.
- [ ] Signed Android AAB and Digital Asset Links verification.

Until the gates above are closed, describe this as an owner-only beta / portfolio project, not a public multi-user production service.
