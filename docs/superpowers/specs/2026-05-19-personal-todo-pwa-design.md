# Personal Todo PWA Design

Date: 2026-05-19
Owner: personal use
Workspace: E:\software

## Goal

Build a private, cross-device todo application that can be opened from a WeChat-shared link and installed on phone, tablet, and desktop as a PWA. The app is for one user only. It must sync the same todo list across devices without requiring an account login, support colored life/work-style sections, and provide Eisenhower Matrix quadrants for urgency and importance.

The first deliverable is a polished PWA with cloud sync. Native iOS, Android, Windows, or macOS widgets are deferred, but the app will include compact widget-like views and a data model that can later power native widgets.

## Users And Access

The app is single-user software. It does not use account login. Instead, it uses a private sync code. Each device enters the sync code once, and the app stores it locally on that device. After that, the device opens directly into the todo workspace.

The public app link alone is not enough to read or write todo data. The sync API requires the private sync code on every request. The share page can also generate a device setup link with the sync code in the URL fragment for convenience; this is optional and should be treated like a private key.

## Recommended Stack

- Frontend: Vite, React, TypeScript
- Styling: Tailwind CSS with a small component layer
- Icons: lucide-react
- State and server cache: TanStack Query
- Local form/state helpers: React Hook Form or simple controlled state where lighter
- Backend and sync: Vercel serverless API plus Supabase Postgres
- Deployment: Vercel with HTTPS
- Sharing: public HTTPS URL plus QR code image for sending through WeChat

This stack is chosen because it is fast to build, easy to host, avoids user accounts, keeps database service credentials on the server, and gives a clean path to future native widget clients.

## Core Product Scope

The first version includes:

- Private sync-code setup, lock, and reset
- Single-user access enforcement through the sync API
- Cloud-synced todos
- Colored sections such as Life, Work, Study, Health, and custom sections
- Four Eisenhower quadrants:
  - Important and urgent
  - Important, not urgent
  - Urgent, not important
  - Not urgent, not important
- Add, edit, complete, reopen, delete, and restore recently deleted tasks
- Move tasks between sections and quadrants
- Filter by section, status, due date, and quadrant
- Views for Today, Matrix, Sections, Completed, and Compact
- PWA install support through manifest and service worker
- Responsive layouts for phone, tablet, and desktop
- WeChat-friendly install/share page with QR code and short instructions

The first version does not include multi-user collaboration, paid accounts, natural-language date parsing, calendar sync, notifications, or native operating-system widgets.

## Experience Design

The app opens directly into the task workspace after the sync code is saved on the device. There is no marketing landing page.

Phone layout:

- Bottom tab navigation for Today, Matrix, Sections, and Compact
- Floating add button
- Full-screen task editor sheet
- Compact task rows that can be completed with one tap

Tablet layout:

- Left navigation rail
- Main task surface
- Optional details panel for editing the selected task

Desktop layout:

- Sidebar navigation
- Main view with denser task lists
- Keyboard-friendly editing

The visual style should feel calm, private, and practical. Use a restrained neutral base, section color accents, clear quadrant colors, and small icon buttons for common actions.

## Views

### Today

Shows overdue and due-today tasks first, then manually pinned or high-priority tasks. It is the default daily operating view.

### Matrix

Shows the four urgency/importance quadrants in a 2x2 layout on tablet and desktop. On phone, quadrants become stacked panels with segmented controls or tabs to keep the screen readable.

### Sections

Groups tasks by user-defined section. Each section has a name and color. Default sections are Work, Life, Study, and Health, but they can be renamed or deleted.

### Compact

A widget-like view designed for quick glances. It shows the next few important or due tasks, minimal controls, and a clear add button. This view is useful when saved to a phone home screen or opened from WeChat.

### Completed

Shows completed tasks by completion date and allows reopening them.

## Data Model

### sections

- id: uuid
- workspace_id: text
- name: text
- color: text
- position: integer
- created_at: timestamp
- updated_at: timestamp

### todos

- id: uuid
- workspace_id: text
- section_id: uuid
- title: text
- notes: text nullable
- due_date: date nullable
- is_important: boolean
- is_urgent: boolean
- is_pinned: boolean
- is_completed: boolean
- completed_at: timestamp nullable
- position: integer
- deleted_at: timestamp nullable
- created_at: timestamp
- updated_at: timestamp

Quadrant membership is derived from `is_important` and `is_urgent`, so a task never drifts out of sync between list views and matrix views.

## Sync And Offline Behavior

The serverless sync API is the source of truth. The API validates the private sync code, then reads and writes Supabase rows for one configured workspace. The frontend uses TanStack Query for fetching and mutation state. Mutations update the UI optimistically, then reconcile with the API.

The PWA caches the app shell so it can open when connectivity is poor. Full offline editing is not part of the first version. If the network is unavailable, the app shows existing cached data and disables writes with a clear offline state. If the sync API is not configured during local development, the app runs in local demo mode so the UI can still be tested.

This is simpler and safer for a single-user first release. True offline write queues can be added later if needed.

## Security And Privacy

No account login is required. The private sync code acts like a device key. The Vercel serverless API compares the incoming sync code with the server-side `SYNC_KEY` environment variable before allowing reads or writes.

The Supabase service-role key is never shipped to the browser. It is available only to serverless API functions. The browser stores only the user-entered sync code in local storage.

Frontend environment variables:

- `VITE_SYNC_API_URL` optional; defaults to the current origin in deployment

Server environment variables:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SYNC_KEY`
- `SYNC_WORKSPACE_ID`

The sync code should be long and private. A random phrase or password-manager-generated value is recommended.

## WeChat Delivery

The deployed app has a stable HTTPS URL. A QR code points to this URL. The user can send the link or QR code to themselves in WeChat and open it on phone, tablet, or desktop.

The app includes a simple install/share page reachable from settings. It explains, in short Chinese copy, how to add the PWA to the home screen or desktop. It can show a normal app QR code and an optional private setup QR code that includes the sync code in the URL fragment. It does not require a WeChat official account for the first version.

## Future Native Widget Path

The first release includes a Compact view but not true native widgets. Later native widgets can read from the same Supabase tables through a small API layer or platform-specific clients.

Potential future paths:

- iOS WidgetKit wrapper
- Android App Widget wrapper
- Windows widget or small tray app
- macOS menu bar or desktop widget

The current data model deliberately keeps tasks and quadrants simple so these future clients do not need to duplicate business logic.

## Error Handling

- Sync-code errors show retryable, human-readable messages.
- Invalid sync code shows a locked state and a reset action.
- Network failures keep the current UI state visible and mark failed saves.
- Delete uses soft delete through `deleted_at`, enabling recent restore.
- Empty states are practical and action-oriented, with a direct add button.

## Testing And Verification

Implementation should include:

- Unit tests for quadrant derivation, filtering helpers, sync-code handling, and local repository behavior
- Component tests for task creation/editing behavior where practical
- Sync API review for service-key isolation and sync-code enforcement
- Manual verification on desktop and mobile viewport sizes
- PWA verification for manifest, installability, responsive layout, and app-shell caching
- Browser check for WeChat-opened URL behavior where possible

## Implementation Milestones

1. Scaffold React/Vite/TypeScript app with styling and routing.
2. Add sync-code gate, API client, and local demo fallback.
3. Add Supabase migrations and serverless API functions.
4. Build todo and section CRUD.
5. Build Today, Matrix, Sections, Completed, and Compact views.
6. Add PWA manifest, service worker, install/share page, and QR code generation.
7. Polish responsive layout and verify on desktop/mobile.
8. Deploy to HTTPS hosting and provide the final link plus QR code.
