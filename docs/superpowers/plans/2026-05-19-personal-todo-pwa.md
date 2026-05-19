# Personal Todo PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a private single-user PWA todo app with colored sections, Eisenhower quadrants, no account login, one private sync code, compact widget view, and WeChat-friendly install sharing.

**Architecture:** The frontend is a Vite React TypeScript app. Pure todo behavior lives in tested domain modules. Cross-device sync uses a serverless API that validates a private sync code, then reads and writes one Supabase workspace with a server-side service-role key. If the sync API is absent, the app runs in local demo mode.

**Tech Stack:** Vite, React, TypeScript, Vitest, Testing Library, Tailwind CSS, lucide-react, TanStack Query, Supabase JS, Vercel serverless functions, vite-plugin-pwa, qrcode.

---

## File Structure

- `package.json`: scripts and dependencies.
- `index.html`: PWA HTML entry.
- `vite.config.ts`: Vite, Vitest, and PWA config.
- `tsconfig*.json`: TypeScript config.
- `tailwind.config.js`, `postcss.config.js`: styling pipeline.
- `.env.example`: frontend and server environment variables.
- `public/icon.svg`: install icon source.
- `supabase/migrations/202605190001_initial_schema.sql`: workspace-scoped sections and todos tables.
- `api/_lib/config.ts`: server env parsing and sync-code validation.
- `api/_lib/supabase.ts`: server-side Supabase admin client.
- `api/_lib/handlers.ts`: shared JSON response and request helpers.
- `api/bootstrap.ts`: seeds default sections for the private workspace.
- `api/sections.ts`: serverless sections CRUD.
- `api/todos.ts`: serverless todos CRUD.
- `src/main.tsx`: React root.
- `src/App.tsx`: app composition.
- `src/styles.css`: Tailwind layers and app CSS.
- `src/types.ts`: shared domain types.
- `src/domain/todo.ts`: pure quadrant, filtering, sorting, and defaults.
- `src/domain/todo.test.ts`: Vitest coverage for todo behavior.
- `src/lib/env.ts`: frontend config, sync-code storage, and API URL helpers.
- `src/lib/env.test.ts`: tests for sync-code and config behavior.
- `src/data/todoRepository.ts`: repository interface, local demo repository, and API repository.
- `src/data/todoRepository.test.ts`: local repository and API mapping tests.
- `src/hooks/useTodos.ts`: TanStack Query hooks and mutations.
- `src/components/SyncGate.tsx`: first-device sync-code setup, lock, reset, and demo notice.
- `src/components/AppShell.tsx`: responsive navigation and view routing.
- `src/components/TaskComposer.tsx`: add/edit task form.
- `src/components/TaskCard.tsx`: reusable task row/card.
- `src/components/TodayView.tsx`: today view.
- `src/components/MatrixView.tsx`: four-quadrant view.
- `src/components/SectionsView.tsx`: section grouped view and section management.
- `src/components/CompletedView.tsx`: completed tasks.
- `src/components/CompactView.tsx`: widget-like quick view.
- `src/components/ShareInstallView.tsx`: QR code and WeChat-friendly setup help.
- `src/test/setup.tsx`: Testing Library setup.
- `README.md`: local run, Supabase, Vercel, and WeChat sharing instructions.

## Task 1: Scaffold App And Tooling

**Files:**
- Create: `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `tailwind.config.js`, `postcss.config.js`, `.gitignore`, `.env.example`, `public/icon.svg`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/test/setup.tsx`

- [ ] **Step 1: Create project config**

Create scripts:

```json
{
  "dev": "vite --host 0.0.0.0",
  "build": "tsc -b && vite build",
  "preview": "vite preview --host 0.0.0.0",
  "test": "vitest",
  "test:run": "vitest run"
}
```

Add dependencies for React, Supabase JS, TanStack Query, lucide-react, qrcode, vite-plugin-pwa, Tailwind, Vitest, and Testing Library.

- [ ] **Step 2: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` is created and npm exits with code 0.

- [ ] **Step 3: Add minimal React root**

`src/App.tsx` renders the initial application title while later tasks add the app shell.

- [ ] **Step 4: Verify baseline**

Run: `npm run build`

Expected: TypeScript and Vite exit with code 0.

## Task 2: Domain Model With TDD

**Files:**
- Create: `src/types.ts`
- Create: `src/domain/todo.test.ts`
- Create: `src/domain/todo.ts`

- [ ] **Step 1: Write failing quadrant tests**

Tests cover the four combinations of `isImportant` and `isUrgent`.

Run: `npm run test:run -- src/domain/todo.test.ts`

Expected: FAIL because `getQuadrant` is missing.

- [ ] **Step 2: Implement quadrant helpers**

Add `Quadrant`, `Todo`, `Section`, `getQuadrant`, `quadrantMeta`, and `applyQuadrant`.

- [ ] **Step 3: Verify quadrant tests pass**

Run: `npm run test:run -- src/domain/todo.test.ts`

Expected: PASS.

- [ ] **Step 4: Add failing selector tests**

Tests cover Today ordering, Completed filtering, Compact ordering, grouping by section, and default section creation.

Run: `npm run test:run -- src/domain/todo.test.ts`

Expected: FAIL because selectors are missing.

- [ ] **Step 5: Implement selectors**

Add `selectVisibleTodos`, `selectCompactTodos`, `groupTodosBySection`, `createDefaultSections`, and deterministic ordering.

- [ ] **Step 6: Verify domain tests pass**

Run: `npm run test:run -- src/domain/todo.test.ts`

Expected: PASS.

## Task 3: No-Account Sync Boundary With TDD

**Files:**
- Create: `src/lib/env.ts`
- Create: `src/lib/env.test.ts`
- Create: `supabase/migrations/202605190001_initial_schema.sql`
- Create: `api/_lib/config.ts`
- Create: `api/_lib/handlers.ts`
- Create: `api/_lib/supabase.ts`

- [ ] **Step 1: Write failing frontend sync config tests**

Tests cover `normalizeSyncCode`, `hasStoredSyncCode`, and `getSyncApiBaseUrl`.

Run: `npm run test:run -- src/lib/env.test.ts`

Expected: FAIL because helpers are missing.

- [ ] **Step 2: Implement frontend sync config helpers**

Helpers trim sync codes, store them in localStorage under `personal-todo-sync-code`, read optional URL fragment `#sync=...`, and resolve API URL from `VITE_SYNC_API_URL` or `window.location.origin`.

- [ ] **Step 3: Verify env tests pass**

Run: `npm run test:run -- src/lib/env.test.ts`

Expected: PASS.

- [ ] **Step 4: Add Supabase migration**

Create `sections` and `todos` with `workspace_id`, `position`, timestamps, soft delete, booleans for quadrant/pinned/completed, and useful indexes. No browser Supabase key is used.

- [ ] **Step 5: Add API helper modules**

Add server helpers to validate `x-sync-code` against `SYNC_KEY`, require `SYNC_WORKSPACE_ID`, and create a server-side Supabase admin client from `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## Task 4: Repository Layer With TDD

**Files:**
- Create: `src/data/todoRepository.ts`
- Create: `src/data/todoRepository.test.ts`
- Create: `api/bootstrap.ts`
- Create: `api/sections.ts`
- Create: `api/todos.ts`

- [ ] **Step 1: Write failing local repository tests**

Tests create a todo, list it, complete it, reopen it, soft delete it, restore it, and update a section color.

Run: `npm run test:run -- src/data/todoRepository.test.ts`

Expected: FAIL because repository is missing.

- [ ] **Step 2: Implement repository interface and local repository**

Implement seeded default sections and in-memory todos for demo mode.

- [ ] **Step 3: Verify local repository tests pass**

Run: `npm run test:run -- src/data/todoRepository.test.ts`

Expected: PASS.

- [ ] **Step 4: Add API repository and serverless endpoints**

The API repository sends `x-sync-code`. Endpoints support GET/POST/PATCH/DELETE for sections and todos plus POST `/api/bootstrap` to seed default sections.

- [ ] **Step 5: Run all tests**

Run: `npm run test:run`

Expected: PASS.

## Task 5: Hooks, Sync Gate, And App Shell

**Files:**
- Modify: `src/App.tsx`
- Create: `src/hooks/useTodos.ts`
- Create: `src/components/SyncGate.tsx`
- Create: `src/components/AppShell.tsx`

- [ ] **Step 1: Wire QueryClient and repository provider**

The app uses API repository when a sync code is stored and local repository in demo mode.

- [ ] **Step 2: Build SyncGate**

Render first-use sync-code setup, optional local demo entry, private setup-link detection, locked state for invalid sync code, and reset action.

- [ ] **Step 3: Build responsive shell**

Add navigation for Today, Matrix, Sections, Completed, Compact, and Share.

- [ ] **Step 4: Verify build**

Run: `npm run build`

Expected: PASS.

## Task 6: Todo Views And Mutations

**Files:**
- Create: `src/components/TaskComposer.tsx`
- Create: `src/components/TaskCard.tsx`
- Create: `src/components/TodayView.tsx`
- Create: `src/components/MatrixView.tsx`
- Create: `src/components/SectionsView.tsx`
- Create: `src/components/CompletedView.tsx`
- Create: `src/components/CompactView.tsx`

- [ ] **Step 1: Build task composer**

Support title, notes, section, due date, important, urgent, and pinned state.

- [ ] **Step 2: Build task card**

Support complete/reopen, edit, soft delete, restore, section color chip, due date, and quadrant indicators.

- [ ] **Step 3: Build Today, Matrix, and Sections views**

Use domain selectors. Matrix renders 2x2 on large screens and stacked readable panels on phone.

- [ ] **Step 4: Build Completed and Compact views**

Completed supports reopen and restore. Compact shows the next few pinned, important, urgent, or due tasks.

- [ ] **Step 5: Verify tests and build**

Run: `npm run test:run`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

## Task 7: PWA, Share Page, Docs, And Visual QA

**Files:**
- Modify: `vite.config.ts`
- Create: `src/components/ShareInstallView.tsx`
- Modify: `src/styles.css`
- Modify: `.env.example`
- Create: `README.md`

- [ ] **Step 1: Add PWA manifest and caching**

Configure app name, theme color, icons, and app-shell caching through `vite-plugin-pwa`.

- [ ] **Step 2: Add QR code share/install view**

Use `qrcode` to render the current app URL and optional private setup URL with `#sync=...`. Include short Chinese instructions for WeChat sharing and Add to Home Screen.

- [ ] **Step 3: Write README setup**

Document local run, Supabase migration, Vercel env vars, deployment, sync code setup, and WeChat link/QR sharing.

- [ ] **Step 4: Verify**

Run: `npm run test:run`

Expected: PASS.

Run: `npm run build`

Expected: PASS.

Run: `npm run dev`

Expected: Vite serves the app locally. Verify desktop and mobile layouts, task creation, quadrant switching, section colors, compact view, and share page.

## Self-Review Checklist

- Spec coverage: no-account sync, private sync code, cloud-ready API, sections, quadrants, CRUD, Today, Matrix, Sections, Completed, Compact, PWA, and WeChat sharing are covered.
- Completeness check: every task names files, expected behavior, and verification commands.
- Type consistency: frontend uses camelCase `Todo`/`Section`; API and Supabase own snake_case conversion.
- Known deployment boundary: real cross-device sync requires user-owned Supabase and Vercel environment variables.
