# NOVIQ Release Readiness

Last reviewed: 2026-12-25

## Current release position

- **Portfolio / HR demonstration:** suitable as an engineering project when run in a controlled environment and when upstream attribution is retained.
- **Private single-user web deployment:** possible after production secrets, HTTPS hosting, database backups, and the single-user Google sign-in allowlist are configured.
- **Installable PWA:** the frontend now provides a web app manifest, 192/512px icons, a maskable icon, a service worker, and an offline fallback. Installability still needs verification on the final HTTPS origin.
- **Google Play public release:** **not ready**.

## Release blockers

1. **Multi-user isolation:** `backend/api/routes.py` currently returns the shared `default` user ID. Database models support user IDs in some places, but the request/authentication identity is not propagated consistently through all routes, runtime jobs, document retrieval, and orchestration. Do not open the current backend to public sign-ups: users could share conversations or other state.
2. **Authentication product flow:** the current NextAuth Google provider uses an email allowlist. It is suitable for a private owner-only deployment, not public self-service registration. A public release needs account lifecycle, verified identity, session revocation, account deletion, rate limiting, and abuse controls.
3. **Backend test suite:** the previous validation run reported failures/errors and dependency-related skips. Run the complete suite in a dependency-complete environment with an isolated test database and fix all failures before launch.
4. **Frontend production build:** not verified in the current build environment because dependency installation did not complete. Run `npm ci`, `npm test -- --runInBand`, `npm run lint`, and `npm run build` in CI.
5. **Production operations:** configure managed PostgreSQL, durable object storage for uploaded documents, backups/restore testing, monitoring, error reporting, rate limits, and secret management. Current local document storage is not a durable multi-instance production storage design.
6. **Legal and Play listing:** publish a real privacy policy and terms matching the final data flows; complete Google Play Data safety, content rating, target API, screenshots, feature graphic, app icon, contact details, and review requirements.

## PWA implementation in this release

- Next.js manifest route at `/manifest.webmanifest`.
- App icons: `/icons/icon-192.png`, `/icons/icon-512.png`, and `/icons/maskable-512.png`.
- Service worker at `/sw.js` with navigation offline fallback only.
- Private API responses, documents, and chat data are intentionally not cached.
- Offline route at `/offline`.

## Required pre-release checks

- [ ] Deploy the web app to a stable HTTPS domain.
- [ ] Verify manifest and icons using Chrome DevTools > Application > Manifest.
- [ ] Verify install prompt / Add to Home Screen on Android Chrome.
- [ ] Verify offline fallback and confirm authenticated data is not cached.
- [ ] Complete the multi-user identity and data-isolation redesign before public signup.
- [ ] Complete security review (authorization, CSRF, XSS, upload limits, SSRF, secrets, rate limits).
- [ ] Run all frontend and backend tests in CI; no unexplained failures.
- [ ] Configure production database, persistent file storage, backups, monitoring, and incident contact.
- [ ] Publish privacy policy and terms that accurately describe model-provider processing and retention.
- [ ] Build and sign Android TWA; host `/.well-known/assetlinks.json` on the verified domain.
- [ ] Complete Play Console listing and policy declarations; submit for review.

## Local verification commands

```bash
# Frontend
cd frontend
npm ci
npm test -- --runInBand
npm run lint
npm run build

# Backend / repository (from repository root)
python tests/run_repo_checks.py
python tests/run_unit_tests.py
```

## Additional hardening applied in this working release

- The Next.js backend proxy now checks the NextAuth session directly at the route handler boundary, in addition to the global middleware. This is defense in depth: an accidental middleware matcher change will not expose the agent proxy.
- The current account model remains intentionally **single-owner / allowlisted**. Do not enable public registration or invite additional accounts until the backend's global orchestrator and all database/service operations are refactored to use a verified request-scoped user identity. The Google allowlist is not a substitute for multi-tenant data isolation.
