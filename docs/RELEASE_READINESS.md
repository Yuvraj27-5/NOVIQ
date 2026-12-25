# NOVIQ Release Readiness

Last reviewed: 2026-12-25

## Current release position

- **Portfolio / HR demonstration:** suitable as a controlled engineering demo when the owner-only sign-in is configured and upstream attribution is retained.
- **Private single-user web deployment:** technically supported by the Cloud Run + Cloud SQL + Vercel runbooks; it still requires owner-supplied cloud configuration, production secrets, HTTPS, backups, and live smoke tests.
- **Installable PWA:** manifest, icons, service worker, and offline fallback are implemented. Installability must still be verified on the final HTTPS origin and a physical Android device.
- **Google Play public release:** **not ready**.

## Verified engineering checks

The latest GitHub Actions run on the reviewed source passed:
- Backend unit-test job.
- Frontend lint, 78 Jest tests, and Next.js production build.
- Deterministic repository checks (19 checks).
- PWA asset verification (11/11) and Docker Compose configuration validation.
- Production dependency security gate: `npm audit --omit=dev --audit-level=high` found no production high/critical advisories.

The full npm audit still reports **5 high and 18 moderate advisories** in the development/test dependency tree. These are not reported by the production-only audit, but should be reviewed and cleaned up as part of ongoing maintenance. Do not claim that the entire dependency tree is vulnerability-free.

## Release blockers

1. **Multi-user isolation:** `backend/api/routes.py` currently returns the shared `default` user ID. Database models support user IDs in some places, but authenticated identity is not propagated consistently through all routes, runtime jobs, document retrieval, and orchestration. Do not open public sign-up or invite additional accounts: users could share conversations or other state.
2. **Authentication product flow:** NextAuth Google sign-in currently uses a single-owner email allowlist. This is suitable for a private beta, not public self-service registration. A public release needs account lifecycle, verified identity, session revocation, account deletion, rate limiting, abuse controls, and authorization tests.
3. **Production operations:** provision managed PostgreSQL, verify Cloud SQL backup/restore, monitoring, error reporting, rate limits, and secret management. Uploaded PDF bytes, chunks, and embeddings are stored in PostgreSQL in the current implementation; validate database capacity and restore behavior. Consider object storage if document volume grows.
4. **Legal and Play listing:** publish a privacy policy and terms matching the final data flows; complete Google Play Data safety, content rating, target API, screenshots, feature graphic, app icon, contact details, and review requirements.

## PWA implementation

- Next.js manifest route at `/manifest.webmanifest`.
- App icons: `/icons/icon-192.png`, `/icons/icon-512.png`, and `/icons/maskable-512.png`.
- Service worker at `/sw.js` with navigation offline fallback only.
- Private API responses, documents, and chat data are intentionally not cached.
- Offline route at `/offline`.

## Required pre-release checks

- [ ] Deploy the web app to a stable HTTPS domain.
- [ ] Configure Google OAuth and keep `AUTH_ALLOWED_EMAILS` restricted to the owner's verified account.
- [ ] Verify manifest and icons using Chrome DevTools > Application > Manifest.
- [ ] Verify Add to Home Screen on Android Chrome and offline fallback on a physical device.
- [ ] Confirm authenticated API responses and private documents are never cached by the service worker.
- [ ] Complete request-scoped identity and data-isolation redesign before public signup.
- [ ] Complete security review (authorization, CSRF, XSS, upload limits, SSRF, secrets, rate limits).
- [ ] Keep the production-only npm audit gate green and continue reducing development/test advisories.
- [ ] Verify PostgreSQL PDF persistence across backend restarts/redeploys and test backup restoration.
- [ ] Configure monitoring, error alerts, and an incident contact.
- [ ] Publish privacy policy and terms that accurately describe model-provider processing and retention.
- [ ] Build and sign Android TWA; host `/.well-known/assetlinks.json` on the verified domain.
- [ ] Complete Play Console listing and policy declarations; submit for review.

## Local verification commands

```bash
# Frontend
cd frontend
npm ci
npm audit --omit=dev --audit-level=high
npm test -- --runInBand
npm run lint
npm run build

# Backend / repository (from repository root)
python tests/run_repo_checks.py
python tests/run_unit_tests.py
```

## Security boundary

The current account model is intentionally **single-owner / allowlisted**. Do not enable public registration or additional users until the backend's global orchestrator and all database/service operations use a verified request-scoped user identity and isolation tests pass. The Google allowlist and server-side bearer-token proxy are defense-in-depth for the private deployment; they are not a multi-tenant authorization system.

## Attribution

NOVIQ is based on the MIT-licensed Personal Agent project. Retain the original license and see [UPSTREAM_ATTRIBUTION.md](UPSTREAM_ATTRIBUTION.md).
