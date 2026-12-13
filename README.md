# Reactive Database AI Chat

A local-first, reactive full-stack AI chat monorepo exploring real-time database sync between PostgreSQL and the browser without manual WebSocket state reconciliation.

## Architecture

```
Browser (React 19 + TanStack DB + ElectricSQL Client)
   │  reads live synced shapes           │  writes mutations (REST)
   ▼                                     ▼
ElectricSQL Sync Engine  ◄── WAL ──  PostgreSQL 16 (logical replication)
                                         ▲
                                         │  Drizzle ORM + streaming AI responses
                                     Hono + Bun API (Vercel AI SDK / OpenRouter)
```

- **`apps/web`**: React 19, Vite 6, TypeScript, and `@tanstack/react-db` + `@tanstack/electric-db-collection` for live reactive collections (`conversations` and `messages`).
- **`apps/backend`**: Bun + Hono REST API using Drizzle ORM against PostgreSQL 16, proxying ElectricSQL shapes (`/api/electric`) and streaming LLM responses via the Vercel AI SDK (`ai` + `@ai-sdk/openai` / OpenRouter).
- **`apps/pgweb`**: Local PostgreSQL browser (`http://localhost:8081`) bundled in `docker-compose.yml` for inspecting tables and replication state.

## Quick Start

1. Start PostgreSQL 16 (with `wal_level=logical`), ElectricSQL, and pgweb:
   ```bash
   docker compose up -d
   ```
2. Copy `.env.example` into `apps/backend/.env` and `apps/web/.env`, and add your `OPENROUTER_API_KEY`.
3. Install dependencies, push the Drizzle schema, and start both apps:
   ```bash
   bun install
   bun run db:push
   bun run dev
   ```
