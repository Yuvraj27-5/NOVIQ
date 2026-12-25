# Validation status

This document records verified CI results separately from deployment and device checks that still require the owner's cloud accounts or hardware.

## Latest verified GitHub Actions checks

The latest completed CI run passed all configured jobs:

- Backend unit tests: **passed** using the PostgreSQL service configured in GitHub Actions.
- Frontend Jest: **7 suites, 78 tests passed**.
- Frontend lint: **passed with no lint errors** after correcting the offline-page navigation and stream-cleanup effect.
- Next.js production build: **passed**.
- Repository checks: **19/19 passed**.
- Production dependency security gate: `npm audit --omit=dev --audit-level=high` reported **0 vulnerabilities**.

The lockfile was updated with non-breaking security fixes, including Next.js 16.5.3, NextAuth 5.0.0-beta.32, Auth.js core 0.41.3, sharp 0.35.6, and PostCSS 8.5.23.

The full dependency audit still reports **5 high and 18 moderate advisories** in the development/test dependency tree. The remaining high advisories include test tooling such as jsdom/Jest-related packages and brace-expansion. Do not describe the entire dependency tree as vulnerability-free. Keep reviewing and updating development dependencies.

## Additional repository checks

- Python syntax compilation: **97 Python files compiled successfully** during the preparation pass.
- PWA source verification: **11/11 checks passed** for the manifest, service worker, offline route, icons, and API/document cache exclusions.
- Docker Compose configuration: **passed** — `docker compose config --quiet` validates the base and local override files with the example environment.
- ZIP archive integrity: verified for the prepared project archive.
- Secret-file scan: no `.env`, private key, PEM, or credentials-named files were found in the prepared source tree at the time of the scan.

## Not yet verified

- Docker Compose end-to-end runtime and database integration on the owner's Windows/Docker environment.
- Production Cloud Run + Cloud SQL deployment and live health/chat/document smoke tests.
- Cloud SQL backup restoration and PDF retrieval after a real production redeploy.
- Vercel production deployment, Google OAuth callback, owner allowlist behavior, and session expiry on the final HTTPS domain.
- PWA installability and offline behavior on a physical Android device.
- Android Trusted Web Activity build/signing, Digital Asset Links verification, and Google Play review.

## Important security boundary

The backend still uses a shared `default` user identity in parts of the API. It must remain behind owner-only Google OAuth allowlisting and the server-side bearer-token proxy. It is **not safe for public multi-user sign-up or public Play Store distribution** until request-scoped identity is propagated through every API, runtime, document, memory, background-job, and persistence operation and cross-user isolation tests pass.

## Re-run the checks

```bash
# Frontend (from frontend/)
npm ci
npm audit --omit=dev --audit-level=high
npm test -- --runInBand
npm run lint
npm run build

# Backend and repository (from repository root)
python tests/run_repo_checks.py
python tests/run_unit_tests.py
```

## Security hardening applied

- The Next.js agent proxy checks the NextAuth session directly at the route handler boundary as well as through the global auth middleware.
- Backend requests require the server-side `AGENT_API_KEY` in non-local environments.
- The frontend never needs to expose the backend bearer token to browser code.
- Google OAuth email allowlisting is restricted to a private owner-only deployment; it is not a replacement for multi-tenant authorization.

