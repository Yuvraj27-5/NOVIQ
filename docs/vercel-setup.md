# Vercel Frontend Deployment Runbook

This runbook deploys NOVIQ as an **owner-only private beta**. The current backend uses a shared `default` user identity; do not enable public sign-up or invite additional users until request-scoped identity and data isolation are implemented and tested.

## Prerequisites

- Cloud Run backend deployed or deployable from this repository.
- Cloud Run service URL available.
- Backend secrets created in Google Secret Manager.
- Vercel account connected to `Yuvraj27-5/NOVIQ`.
- A Google Cloud OAuth **Web application** client for NextAuth sign-in.
- Vercel CLI authenticated, or access to the Vercel dashboard.

## 1. Configure Google sign-in

In Google Cloud Console → APIs & Services → Credentials, create or select an OAuth 2.0 Client ID of type **Web application**.

For the first production deployment, add:

- Authorized JavaScript origin: `https://YOUR-VERCEL-DOMAIN`
- Authorized redirect URI: `https://YOUR-VERCEL-DOMAIN/api/auth/callback/google`

Use the exact production domain assigned by Vercel. Add localhost origins and `http://localhost:3000/api/auth/callback/google` only if you need local development. The NextAuth sign-in callback is different from the optional Gmail integration callback.

## 2. Get the backend URL and token

If the backend is already deployed:

```bash
PROJECT_ID="your-gcp-project-id"
REGION="your-gcp-region"

gcloud run services describe personal-agent-backend \
  --region="${REGION}" \
  --project="${PROJECT_ID}" \
  --format="value(status.url)"
```

Retrieve the backend bearer token without pasting it into chat or committing it:

```bash
gcloud secrets versions access latest \
  --secret=personal-agent-agent-api-key \
  --project="${PROJECT_ID}"
```

The frontend uses this token only in its server-side API proxy. Never use a `NEXT_PUBLIC_*` variable for it.

## 3. Link the Vercel project

From the repository's frontend directory:

```bash
cd frontend
vercel link
```

Select the existing project or create one. Ensure the Vercel project root directory is `frontend`.

## 4. Configure production environment variables

Configure these in Vercel → Project → Settings → Environment Variables. Set them for **Production**. Do not enable Preview deployments with the owner session until you have deliberately configured preview access.

| Variable | Value |
|---|---|
| `AUTH_SECRET` | A fresh, strong random secret (generate locally; never commit it) |
| `AUTH_GOOGLE_ID` | Google OAuth Web Client ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth Web Client Secret |
| `AUTH_ALLOWED_EMAILS` | The one Google account email permitted to sign in |
| `API_BASE_URL` | Bare Cloud Run origin, e.g. `https://service-xxxxx-uc.a.run.app` |
| `AGENT_API_KEY` | Same bearer token configured in Cloud Run Secret Manager |

Generate an `AUTH_SECRET` locally, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Do not share or paste any secret into this conversation. Do not append `/api/v1` to `API_BASE_URL`. The Next.js proxy maps browser requests to the backend routes.

## 5. Deploy the frontend

```bash
vercel --prod
```

Record the production origin, for example `https://your-project.vercel.app`.

If the domain changes, update the Google OAuth authorized origin and callback URI, then redeploy.

## 6. Update backend CORS

After the Vercel origin is known, redeploy the backend with the exact origin:

```bash
PROJECT_ID="your-gcp-project-id"
REGION="your-gcp-region"
VERCEL_URL="https://your-project.vercel.app"

VERCEL_URL="${VERCEL_URL}" \
  deploy/deploy-backend.sh --project "${PROJECT_ID}" --region "${REGION}"
```

The backend must have `ENVIRONMENT=production`, `AGENT_API_KEY`, `GEMINI_API_KEY` (or a supported model key), `DATABASE_URL`, and `ALLOWED_ORIGINS` set through Cloud Run and Secret Manager. Never deploy with a blank API key or wildcard CORS.

## 7. Verify the deployment

Check backend health using the bearer token:

```bash
PROJECT_ID="your-gcp-project-id"
REGION="your-gcp-region"
AGENT_API_KEY="$(gcloud secrets versions access latest \
  --secret=personal-agent-agent-api-key --project="${PROJECT_ID}")"
SERVICE_URL="$(gcloud run services describe personal-agent-backend \
  --region="${REGION}" --project="${PROJECT_ID}" --format="value(status.url)")"

curl -sSf -H "Authorization: Bearer ${AGENT_API_KEY}" \
  "${SERVICE_URL}/api/v1/health"
```

Then verify in a private/incognito browser window:

- Google sign-in accepts the allowlisted account and rejects an unlisted account.
- The app loads after sign-in and redirects unauthenticated visitors to `/login`.
- A new chat works and persists after refresh.
- A synthetic sample PDF can be uploaded and queried.
- Web research and tool activity work.
- Sign-out invalidates the browser session.
- The browser's network panel never exposes `AGENT_API_KEY`.
- Backend restart does not lose PostgreSQL data.

The frontend proxy health route is `/api/agent/health`; it requires an authenticated browser session.

## 8. Optional Gmail integration

Gmail OAuth is separate from NextAuth Google sign-in. Enable it only after creating the required Gmail integration secrets and encryption key in Secret Manager. Its callback URI is:

```text
https://YOUR-VERCEL-DOMAIN/api/agent/gmail/callback
```

Do not add this callback unless the Gmail integration is intentionally enabled and configured.

## Release boundary

This procedure creates a private, single-owner beta. It does **not** make NOVIQ a public multi-user service. Public release still requires request-scoped user identity and authorization throughout conversations, documents, memory, background jobs, and integrations; isolation tests; durable object storage; dependency/security review; privacy policy; and operational monitoring. Google Play distribution additionally requires a signed Android bundle, Digital Asset Links, store declarations, and Google's review.
