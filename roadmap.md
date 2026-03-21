# Pulse UI — Roadmap

## Done (Phase 1 — Foundation)
- [x] Project setup: React 19 + Vite 7 + TypeScript + Tailwind 4
- [x] Layout: collapsible sidebar + responsive main area
- [x] Dark mode with persistence (Zustand + localStorage)
- [x] React Router v7 with routes
- [x] Home page: animated agent character (idle/working/done states)
- [x] Radial menu navigation with spring animations
- [x] Task input component (agent type selector + auto-resize textarea)
- [x] Status bar (active/passed/failed/total stats)
- [x] Agents page — agent configuration cards (5 roles)
- [x] Integrations page — Slack/Shortcut/Sentry status cards
- [x] Errors page — system error log with severity badges
- [x] Settings page — avatar picker, general settings, paths, danger zone
- [x] Common components: Card, PageHeader, RoleBadge, StatusBadge
- [x] Avatar system (2 presets + custom upload/URL)
- [x] Mock data for all pages
- [x] Framer Motion page transitions
- [x] Thought bubble system on agent character
- [x] Working state animation (pulse rings + streaming code snippets)

## Done (Phase 2 — API Integration, partial)
- [x] Axios HTTP client setup (`src/api/client.ts`)
- [x] @tanstack/react-query setup (QueryClientProvider in main.tsx)
- [x] Feature-based architecture (pages/tasks/ with api/, components/, hooks/, types)
- [x] Common components extracted to `src/common/components/`
- [x] Tasks page: fetch from `GET /api/agents/tasks` (real backend)
- [x] Task detail: fetch from `GET /api/agents/tasks/{id}` (real backend)
- [x] Backend DTO → frontend type mappers (TaskType, TaskSource)
- [x] Task ID prefix (`TASK-1` display, numeric on backend)
- [x] Rerun task button (`POST /api/agents/run` with same type + description)
- [x] Removed mock step-by-step data (not stored on backend)
- [x] Removed "Post to Shortcut" button (backend does this automatically)
- [x] Loading skeletons + error states with retry

## To Do (Phase 2 — API Integration, remaining)
- [ ] `POST /api/agents/run` — submit task from Home page TaskInput
- [ ] Real-time agent state: idle → working → done based on API
- [ ] Error handling improvements (toasts/notifications)
- [ ] Zod validation for API responses
- [ ] Migrate remaining pages to feature-based structure (Errors, Operations, Settings)

## To Do (Phase 3 — Live Updates)
- [ ] WebSocket or SSE for real-time task progress
- [ ] Live agent output streaming (Claude CLI stream-json events)
- [ ] Live status bar updates
- [ ] Notification system (toast/snackbar for task completion)

## To Do (Phase 4 — Rich Features)
- [ ] Tasks: server-side pagination
- [ ] Tasks: stats endpoint (or include in paginated response)
- [ ] Agent configuration editing (model, timeout, budget, tools)
- [ ] Integration settings (enable/disable, configure tokens)
- [ ] Error acknowledgment API
- [ ] Memory viewer (agent memories per type)
- [ ] Memory CRUD from UI
- [ ] Screenshot listing API (`GET /api/agents/tasks/{id}/screenshots`)

## To Do (Phase 5 — Analytics)
- [ ] Cost dashboard (tokens/$ per task, per agent type, over time)
- [ ] Test coverage map (what was tested, when, result)
- [ ] Agent performance charts (success rate, avg duration)
- [ ] Task timeline visualization

## To Do (Phase 6 — Production)
- [ ] Docker build (bundle with backend or standalone nginx)
- [ ] Environment-based config (API URL, feature flags)
- [ ] Auth/login (if needed for multi-user)
- [ ] PWA support (offline shell, push notifications)
- [ ] Mobile responsive layout
- [ ] E2E tests (Playwright)
- [ ] Unit tests (Vitest)
