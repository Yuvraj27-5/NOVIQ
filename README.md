# NOVIQ

[![CI](https://github.com/Yuvraj27-5/NOVIQ/actions/workflows/ci.yml/badge.svg)](https://github.com/Yuvraj27-5/NOVIQ/actions/workflows/ci.yml)

**Think. Remember. Assist.**

NOVIQ is an AI personal assistant designed to help you think through questions, work with your documents, research information, and keep useful context across conversations. It is built on a modular agent backend and a web workspace.

> **Project status:** NOVIQ is an active transformation of the open-source Personal Agent project. The current codebase includes chat, persisted conversations, LangGraph tool orchestration, PDF retrieval (RAG), web search, scratchpad notes, profile memory, and runtime activity views. The web client now includes an installable PWA shell. **Important:** the current backend still uses a shared default user identity; it is suitable only for a single-user/private deployment behind access control. Do not expose it as a public multi-user service until per-account data isolation is implemented and tested. Voice interaction and richer long-term memory are future work.

## What NOVIQ can do today

- **AI conversations:** multi-turn conversations with persisted history.
- **Document Q&A:** upload PDFs and ask questions grounded in retrieved document chunks.
- **Research:** use the configured internet-search tool to retrieve information.
- **Useful tools:** calculator, current time, scratchpad, and user-profile tools.
- **Tool transparency:** inspect assistant tool activity and run status.
- **Conversation continuity:** conversation titles and history summarisation help manage longer sessions.

## Product direction

NOVIQ is being developed toward a more capable personal assistant, with a focus on: long-term and user-controlled memory, stronger RAG workflows, voice interaction, useful external integrations, and reliable agent workflows. These will be added incrementally and documented as they become available.

## Architecture

```mermaid
flowchart LR
    UI[Next.js + React workspace] --> Proxy[Next.js API proxy]
    Proxy --> API[FastAPI backend]
    API --> Runtime[Durable runtime service]
    Runtime --> Graph[LangGraph agent]
    Graph --> Tools[Tool registry]
    Tools --> Search[Web search]
    Tools --> RAG[Document retrieval]
    Tools --> Memory[Profile + scratchpad]
    Graph --> LLM[Gemini / OpenAI provider]
    API --> DB[(PostgreSQL)]
    RAG --> DB
```

### Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, React, JavaScript |
| Backend API | Python, FastAPI |
| Agent orchestration | LangChain, LangGraph |
| Model providers | Google Gemini (default), OpenAI (optional) |
| Persistence | PostgreSQL, SQLAlchemy |
| Retrieval | PDF processing, embeddings, PostgreSQL-backed semantic search |
| Runtime updates | Server-Sent Events (SSE), status/event polling fallback |

## Run locally

### Prerequisites

- Docker Desktop / Docker Engine with the Compose plugin (recommended)
- A Gemini API key (or configure another supported provider)
- Node.js 22.13+ and Python 3.11+ for optional non-Docker development

### 1. Configure environment

```bash
git clone https://github.com/Yuvraj27-5/NOVIQ.git
cd NOVIQ

# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env`. For local Google sign-in, also configure `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, and `AUTH_ALLOWED_EMAILS` in `.env`. Create a Google OAuth Web application client and add `http://localhost:3001/api/auth/callback/google` as an authorized redirect URI. Keep the allowlist restricted to your own verified email for the current owner-only release.

Generate an `AUTH_SECRET` locally with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Other integrations and observability providers are optional; see the comments in `.env.example`. Never commit real API keys, OAuth secrets, tokens, or local `.env` files.

### 2. Start NOVIQ

```bash
docker compose up --build
```

### 3. Open the app

- Web workspace: http://127.0.0.1:3001
- Backend API (Docker): http://127.0.0.1:8001
- API documentation (local backend only): http://127.0.0.1:8000/docs

Stop the services with `docker compose down`.

## Development without Docker

Backend (from the repository root):

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload
```

Frontend (in a second terminal):

```bash
cd frontend
# Windows PowerShell
Copy-Item .env.local.example .env.local
# macOS / Linux
cp .env.local.example .env.local

npm ci
npm run dev
```

For this standalone frontend mode, configure the Google OAuth redirect URI as `http://localhost:3000/api/auth/callback/google` and keep the frontend/backend `AGENT_API_KEY` values aligned if backend bearer auth is enabled.

## Validation

Frontend checks (from `frontend/`):

```bash
npm audit --omit=dev --audit-level=high
npm test -- --runInBand
npm run lint
npm run build
```

Repository checks (from the repository root):

```bash
python tests/run_repo_checks.py
python tests/run_unit_tests.py
```

Backend tests run against a dedicated PostgreSQL test database. Configure `TEST_DATABASE_URL` as described in `.env.example`; never point tests at production or personal runtime data. The production dependency audit is gated in CI; development/test dependency advisories are tracked separately. See [`docs/VALIDATION.md`](docs/VALIDATION.md) for current evidence and limitations.

## Repository structure

```text
backend/       FastAPI API, agent orchestration, runtime, tools, persistence
frontend/      Next.js assistant workspace
docs/          Project and contribution documentation
tests/         Backend, runtime, frontend, and repository checks
deploy/        Deployment configuration
```

## Installable app

The web client includes a PWA manifest, app icons, and an offline fallback shell. Deploy it over HTTPS to enable browser installation. The PWA does not cache private chats or API responses. For Google Play distribution, use the Trusted Web Activity (TWA) process described in [`android/twa/README.md`](android/twa/README.md); a verified production domain, Android signing key, Digital Asset Links file, Play Console account, privacy policy, and store review are still required.

## Security notes

- Keep credentials in environment variables or the supported credential store.
- Do not commit `.env`, OAuth tokens, cookies, database dumps, or user documents.
- Use a dedicated test database for automated tests.
- Review authentication and access-control configuration before exposing an instance publicly. The current backend maps application data to a shared `default` user; public multi-user deployment is blocked until this is replaced with authenticated per-user identity and isolation.

## Portfolio and deployment

- [Resume bullets, interview talking points, and demo script](docs/RESUME_AND_DEMO.md)
- [Release readiness and known limitations](docs/RELEASE_READINESS.md)
- [Cloud Run backend deployment](docs/cloud-run-setup.md)
- [Vercel frontend deployment](docs/vercel-setup.md)

PDF bytes, extracted chunks, and embeddings are persisted in PostgreSQL. Production deployments must still verify Cloud SQL backups and restore behavior.

## Attribution and license

NOVIQ is based on the MIT-licensed [Personal Agent](https://github.com/gtpooniwala/personal-agent) project. See [`docs/UPSTREAM_ATTRIBUTION.md`](docs/UPSTREAM_ATTRIBUTION.md) and retain the original [`LICENSE`](LICENSE). NOVIQ-specific changes should be documented in this repository as they are made.

## Release status

NOVIQ currently has an owner-only deployment path using Google OAuth allowlisting. It is not yet a public multi-user production service or a Play Store-approved application. The backend still has process-wide single-user assumptions, and public registration must remain disabled until request-scoped identity and authorization are implemented across conversations, documents, memory, background jobs, and integrations.

See [`docs/RELEASE_READINESS.md`](docs/RELEASE_READINESS.md) and [`docs/GO_LIVE_CHECKLIST.md`](docs/GO_LIVE_CHECKLIST.md) for the verified status, deployment requirements, and remaining release gates.
