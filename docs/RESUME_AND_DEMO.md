# NOVIQ — Resume and Interview Guide

NOVIQ is a portfolio project based on the MIT-licensed Personal Agent project. Preserve the upstream attribution and license when presenting or distributing it.

## Resume entry (accurate for the current codebase)

**NOVIQ — AI Personal Assistant | Full-Stack, Agentic AI**
- Extended an open-source personal-agent foundation into a branded AI assistant with a Next.js workspace and a Python/FastAPI backend.
- Integrated LangChain and LangGraph tool orchestration for multi-turn conversations, web research, calculator utilities, scratchpad/profile context, and asynchronous agent runs.
- Implemented PDF question-answering using document ingestion, chunk retrieval, embeddings, and PostgreSQL-backed persistence.
- Built a server-side Next.js API proxy that keeps the backend bearer token out of browser code, with Google OAuth email allowlisting for a private owner-only deployment.
- Containerized the application with Docker Compose and added GitHub Actions CI for backend tests, frontend checks, and repository validation.

**Technology:** Python, FastAPI, LangChain, LangGraph, PostgreSQL, SQLAlchemy, Next.js, React, JavaScript, Docker, GitHub Actions, Google OAuth, Gemini API.

### Claims to avoid until verified

- Do not claim public multi-user support, tenant isolation, production uptime, deployed users, Play Store approval, voice assistant support, or real-time performance benchmarks.
- The current CI validation has passed: 78 frontend tests, frontend lint, Next.js production build, backend unit tests, and 19 repository checks.
- The production-only npm audit gate reports zero high/critical vulnerabilities. The full development/test dependency tree still has 5 high and 18 moderate advisories; do not claim the entire dependency tree is vulnerability-free.
- Do not claim authorship of the upstream Personal Agent implementation. Describe NOVIQ as an extension/derivative project and retain the MIT license and attribution.

## Recommended live demo (3–5 minutes)

1. Sign in with the single allowlisted Google account.
2. Start a new conversation and ask a question that needs a tool (for example, a calculation).
3. Upload a non-sensitive sample PDF and ask a question answerable from that document.
4. Demonstrate a web-research query and show the tool activity/status.
5. Open the conversation history and show that the conversation persists after refresh.
6. Explain the architecture: Next.js UI → authenticated server-side proxy → FastAPI → LangGraph tools/RAG → PostgreSQL.

Use a synthetic/sample PDF only. Never demo with personal documents, private credentials, or real user data.

## Engineering story for interviews

Be ready to explain:
- Why a graph-based agent orchestration layer is used instead of a single prompt call.
- How document chunking, embeddings, retrieval, and context injection work.
- How asynchronous run submission/status polling keeps long-running agent work from blocking the UI.
- Why the browser never receives the backend bearer token.
- Why the current shared default backend identity limits deployment to one owner and what request-scoped identity, authorization checks, and isolation tests are required before multi-user release.

## Release evidence to collect

- Keep a green GitHub Actions run attached to the exact release commit.
- Capture a fresh CI run after any future dependency or application-code changes.
- Screenshots captured from the running application (not concept mockups).
- A short screen recording of the demo flow.
- A deployed HTTPS URL and a health/chat smoke-test record, once deployment is completed.
- A security review and dependency audit before opening the service to public users.
