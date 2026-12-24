# NOVIQ

**Your AI Personal Assistant** — think, remember, and assist.

NOVIQ is an evolving personal-assistant application built on an existing open-source foundation. The goal is to bring conversational AI, persistent memory, document retrieval (RAG), web research, and practical tools into one coherent assistant.

## Project status

This repository is being prepared from the upstream **Personal Agent** project by [gtpooniwala/personal-agent](https://github.com/gtpooniwala/personal-agent). The upstream MIT license and attribution are retained. NOVIQ-specific changes and original engineering work will be documented separately as they are implemented and verified.

## Planned direction

- Conversational assistant experience
- Persistent user memory and personalization
- Document ingestion and retrieval-augmented generation (RAG)
- LangChain / LangGraph-based orchestration
- Web research and tool integrations
- Configurable LLM providers
- Clear setup, testing, and deployment workflows

## Technology foundation

The upstream project includes a Python/FastAPI backend, a Next.js frontend, LangChain/LangGraph orchestration, and PostgreSQL-backed persistence. Refer to the source and configuration files for the exact supported setup and capabilities.

## Attribution

NOVIQ builds on the open-source **Personal Agent** project by [gtpooniwala](https://github.com/gtpooniwala). This repository is not a claim of authorship over the upstream implementation. See [LICENSE](LICENSE) and [README_ORIGINAL.md](README_ORIGINAL.md) for the original license and project documentation.

## Development

Setup instructions will be finalized alongside the imported source and verified environment configuration. Do not commit API keys, credentials, or local `.env` files.
