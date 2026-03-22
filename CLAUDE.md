# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Initial setup (install deps + generate Prisma client + run migrations)
npm run setup

# Development server (Turbopack)
npm run dev

# Build
npm run build

# Lint
npm run lint

# Run all tests
npm test

# Run a single test file
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx

# Reset the database
npm run db:reset
```

## Architecture

UIGen is an AI-powered React component generator. Users describe components in a chat; the AI writes files into a virtual (in-memory) file system; a live iframe preview renders them instantly.

### Core Data Flow

1. User types a prompt → `ChatProvider` (`src/lib/contexts/chat-context.tsx`) sends it via `useChat` (Vercel AI SDK) to `POST /api/chat`
2. The API route (`src/app/api/chat/route.ts`) calls `streamText` with two AI tools: `str_replace_editor` and `file_manager`
3. As the AI streams tool calls, the client's `onToolCall` handler passes them to `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`), which mutates the `VirtualFileSystem` and triggers a `refreshTrigger` counter increment
4. `PreviewFrame` (`src/components/preview/PreviewFrame.tsx`) reacts to `refreshTrigger`, transpiles all VFS files via Babel standalone (`src/lib/transform/jsx-transformer.ts`), builds an import map with blob URLs (third-party packages resolved via `esm.sh`), and injects it into the iframe's `srcdoc`

### VirtualFileSystem (`src/lib/file-system.ts`)

A fully in-memory tree-based FS. Key methods: `createFile`, `updateFile`, `deleteFile`, `rename`, `replaceInFile`, `insertInFile`, `serialize` / `deserializeFromNodes`. The serialized form (plain JSON with `FileNode` objects) is stored in Prisma's `Project.data` field.

### AI Tools

Defined server-side in `src/lib/tools/`:
- **`str_replace_editor`** — `create`, `str_replace`, `insert` commands for file editing
- **`file_manager`** — `rename`, `delete` commands

The AI is instructed (via `src/lib/prompts/generation.tsx`) that:
- Every project must start with `/App.jsx` as the entry point
- Style only with Tailwind CSS (no hardcoded styles)
- Local imports use the `@/` alias (e.g., `@/components/Foo`)
- No HTML files — `/App.jsx` is the entrypoint

### AI Provider (`src/lib/provider.ts`)

Uses `claude-haiku-4-5` via `@ai-sdk/anthropic`. When `ANTHROPIC_API_KEY` is absent, falls back to `MockLanguageModel`, which returns static component code. The mock uses fewer `maxSteps` (4 vs 40) to prevent repetition.

### Authentication (`src/lib/auth.ts`)

JWT sessions stored in an httpOnly cookie (`auth-token`), signed with `JWT_SECRET` env var (defaults to `"development-secret-key"`). Middleware (`src/middleware.ts`) protects `/api/projects` and `/api/filesystem`. The `/api/chat` route is **not** protected — anonymous users can generate components.

### Project Persistence

Only authenticated users have projects saved to SQLite via Prisma. `Project.messages` and `Project.data` are JSON strings. Anonymous work is tracked client-side via `src/lib/anon-work-tracker.ts` (localStorage) to prompt save-on-signup.

### Layout Structure (`src/app/main-content.tsx`)

Resizable split pane: Chat (35%) | Preview/Code (65%). The right panel toggles between:
- **Preview**: `PreviewFrame` iframe
- **Code**: `FileTree` (30%) + Monaco `CodeEditor` (70%)

### Database

Prisma with SQLite at `prisma/dev.db`. Generated client output is `src/generated/prisma/`. The schema is defined in `prisma/schema.prisma` — reference it whenever you need to understand the structure of data stored in the database.

### Code Style

Use comments sparingly — only for complex logic that isn't self-evident from the code itself.

### Testing

Vitest + jsdom + React Testing Library. Tests live in `__tests__/` subdirectories next to the components they test.
