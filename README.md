# FlowTrack

FlowTrack is a local-first desktop project management app for solo developers and very small teams.

It is built around the messy middle of client work: capturing requests, turning them into requirements and work items, tracking what is ready for test or production, and preparing clear client updates without needing a full SaaS project management stack.

Data is stored locally in SQLite. There is no hosted backend today.

## Current Focus

FlowTrack is designed for a developer working directly with a client who may not know software development terminology.

The app separates the workflow into a few practical areas:

- **Client Inbox** for incoming requests, bug reports, questions, and clarification notes
- **Plan** for requirements, questions, decisions, links, and breakdown notes
- **Build** for work items, bugs, delivery state, and milestone progress
- **Report** for drafting client-facing updates

The core work model uses unified work items rather than separate task and bug systems. A work item can be a task, bug, change, research item, or chore.

## Tech Stack

- Electron
- React
- TypeScript
- Vite
- SQLite
- Drizzle ORM
- better-sqlite3
- Tailwind CSS
- shadcn/ui-style components
- TanStack Query
- Zustand

## Requirements

- Node.js 20 or newer
- pnpm
- Git

On Windows, native dependencies such as `better-sqlite3` may require the usual native build tooling. If Electron or Node versions change, rebuilding native modules may be required.

## Getting Started

Install dependencies:

```bash
pnpm install
```

Run the app in development:

```bash
pnpm dev
```

Run TypeScript checks:

```bash
pnpm typecheck
```

Run linting:

```bash
pnpm lint
```

Build a packaged app:

```bash
pnpm build
```

## Database

FlowTrack uses SQLite through Drizzle ORM.

The app database is created in Electron's user data directory. Drizzle migrations live in:

```text
electron/main/db/migrations
```

The schema is split by domain under:

```text
electron/main/db/schema
```

After changing the schema, generate a migration with:

```bash
pnpm exec drizzle-kit generate
```

For local schema experiments against the development database:

```bash
pnpm exec drizzle-kit push
```

## Native Module Rebuild

If `better-sqlite3` fails to load after installing dependencies, changing Node/Electron versions, or switching machines, rebuild it for Electron:

```bash
pnpm exec electron-rebuild -f -w better-sqlite3
```

## Project Structure

```text
electron/
  main.ts                  Electron main entry
  preload.ts               Safe renderer bridge
  main/db                  SQLite, Drizzle schema, migrations, queries
  main/ipc                 IPC handlers

shared/
  schemas                  Shared Zod schemas and TypeScript types
  types.ts                 Window API contract and exported shared types

src/
  components               Renderer UI components
  hooks                    TanStack Query hooks
  pages                    Route-level screens
  store                    Local UI state
  lib                      Renderer utilities
```

## Notes

FlowTrack is still early. The product direction is intentionally local-first, with room for future GitHub issue intake, Git-aware metadata, and eventually lightweight small-team sync.

The current priority is keeping the core workflow useful before adding hosted services.
