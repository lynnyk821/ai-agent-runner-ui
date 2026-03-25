# CLAUDE.md

## Project Overview

**Pulse UI** — Control panel for the AI Agent Runner platform. Manages agent configuration, task execution, result review, and admin operations.

Backend: Spring Boot 4 / Java 21 at `ai-agent-runner` repo (`POST /api/agents/run`).
Data API: Spring Boot at `THT-dataAccessAPI` repo (ES sync, test operations via `/api/common/*`).

## Build & Run

```bash
npm run dev          # Vite dev server (port 5173), proxies /api → localhost:8080
npm run build        # TypeScript check + Vite production build → dist/
npm run lint         # ESLint
npm run preview      # Preview production build
```

## Tech Stack

- **React 19** + TypeScript (strict mode)
- **Vite 7** — bundler + dev server
- **Tailwind CSS 4** — @tailwindcss/vite plugin, JetBrains Darcula dark theme
- **Axios** — HTTP client
- **@tanstack/react-query** — server state management (caching, refetching, mutations)
- **Zod** — API response validation (planned)
- **Framer Motion** — animations
- **Zustand 5** — UI state (theme, sidebar, avatar) with localStorage persistence
- **React Router 7** — client-side routing

## Architecture

Feature-based structure. Each page/feature owns its components, API, hooks, and types.

```
src/
├── api/
│   └── client.ts              # Axios instance (shared)
├── assets/                    # SVG avatars (bmo, jake)
├── common/
│   └── components/            # Shared UI: Card, PageHeader, RoleBadge, StatusBadge
├── components/
│   ├── agent/                 # AgentCharacter, AgentActivity, RadialMenu, TaskInput, StatusBar
│   └── layout/                # Layout, Sidebar (PulseLogo)
├── data/                      # Mock data (legacy, being replaced by API calls)
├── hooks/                     # Global hooks (useMousePosition)
├── pages/
│   ├── tasks/                 # ← Feature-based structure example
│   │   ├── api/
│   │   │   └── tasks.ts       # fetchTasks, fetchTask, rerunTask + backend DTO mappers
│   │   ├── components/
│   │   │   ├── TaskRow.tsx
│   │   │   ├── TaskFilters.tsx
│   │   │   ├── TaskResponse.tsx
│   │   │   ├── TaskError.tsx
│   │   │   ├── RerunButton.tsx
│   │   │   ├── StatCard.tsx
│   │   │   └── Skeletons.tsx
│   │   ├── hooks/
│   │   │   └── useTasks.ts    # useTaskList, useTaskDetail, useRerunTask (react-query)
│   │   ├── types.ts
│   │   ├── TaskHistory.tsx
│   │   └── TaskDetail.tsx
│   ├── settings/              # ← Settings feature
│   │   ├── api/
│   │   │   └── settings.ts    # Config, GitHub OAuth, repos API + mock fallbacks
│   │   ├── components/
│   │   │   ├── GitHubSection.tsx  # GitHub OAuth + repo clone/local path
│   │   │   ├── IntegrationCard.tsx
│   │   │   ├── AgentCard.tsx
│   │   │   ├── UISection.tsx
│   │   │   └── Skeletons.tsx
│   │   ├── hooks/
│   │   │   └── useSettings.ts # react-query hooks for config, repos, GitHub
│   │   ├── types.ts
│   │   ├── Settings.tsx
│   │   └── GitHubCallback.tsx # OAuth callback (popup, no layout)
│   ├── Home.tsx
│   ├── Operations.tsx
│   └── Errors.tsx
├── stores/                    # Zustand stores (uiStore, agentStore)
├── types/                     # Global TypeScript types
├── App.tsx                    # Route definitions
├── main.tsx                   # Entry point + QueryClientProvider
└── index.css                  # Tailwind + Darcula color overrides + Space Grotesk font
```

### Feature structure pattern

Each feature page should follow this structure:
```
pages/{feature}/
├── api/           # API functions, backend DTOs, mappers
├── components/    # Feature-specific components
├── hooks/         # react-query hooks (useQuery, useMutation)
├── types.ts       # Frontend types for this feature
└── {Page}.tsx     # Page components
```

Shared/global components go in `common/components/`.

## Routes

| Path              | Page           | Purpose                                         |
|-------------------|----------------|--------------------------------------------------|
| `/`               | Home           | Agent character + multi-agent task input         |
| `/tasks`          | TaskHistory    | Agent task log with filters (status, role)       |
| `/tasks/:taskId`  | TaskDetail     | Task metadata, agent response, rerun button      |
| `/operations`     | Operations     | Admin ops — ES sync, data-access-api controls    |
| `/errors`         | Errors         | System error log with filters, pagination        |
| `/settings`       | Settings       | Appearance, GitHub OAuth, repos, agents, integrations |
| `/settings/github/callback` | GitHubCallback | OAuth popup callback (no layout)     |

## Theme

JetBrains Darcula-inspired dark mode with custom CSS overrides in `index.css`:
- Grays: warm neutral (#2B2B2B → #e8e8e8)
- Accent: amber/orange (#CC7832) — Darcula keyword color
- Semantic: cyan (#6897BB), emerald (#6A8759), pink (#9876AA), blue (#5394EC), red (#BC3F3C)

## Backend API

### ai-agent-runner (port 8080)
```
POST /api/agents/run              → Run agent task (202 Accepted, async)
POST /api/webhooks/shortcut       → Shortcut webhook (story state changes)
GET  /api/agents/tasks            → Task list (paginated)
GET  /api/agents/tasks/{id}       → Task detail with result
GET  /api/config                  → Full config (global, integrations, agents)
PUT  /api/config/agents/{role}    → Update agent config
GET  /api/integrations/github     → GitHub OAuth connection status
GET  /api/integrations/github/authorize → OAuth authorize URL
POST /api/integrations/github/callback  → Exchange OAuth code
DELETE /api/integrations/github   → Disconnect GitHub
GET  /api/repos                   → List cloned repos
POST /api/repos                   → Clone repo (async)
POST /api/repos/local             → Add local path repo
POST /api/repos/{id}/pull         → Git pull
DELETE /api/repos/{id}            → Remove repo
```

### data-access-api (port 33500)
```
GET  /api/common/elastic/company/sync           → ES sync company
GET  /api/common/elastic/company/group/sync      → ES sync group
GET  /api/common/elastic/candidate/sync          → ES sync candidate
GET  /api/common/elastic/sync/progress           → Sync progress
GET  /api/common/elastic/candidate/mismatch      → Mismatch report
POST /api/common/elastic/sync/cleanup            → Cleanup old syncs
```

Vite proxy configured in `vite.config.ts`.

### Type mapping (backend → frontend)

| Backend TaskType   | Frontend AgentRole | Backend TaskSource | Frontend TaskSource |
|--------------------|--------------------|--------------------|---------------------|
| QA_REVIEW          | QA                 | API                | manual              |
| DEV_TASK           | DEV                | SHORTCUT           | shortcut            |
| CODE_REVIEW        | CODE_REVIEW        | SLACK              | slack               |
| PM_TASK            | PM                 |                    |                     |
| GENERAL_TASK       | GENERAL            |                    |                     |

Task IDs displayed with `TASK-` prefix (e.g. `TASK-1`), backed by numeric DB id.

## Types

```typescript
TaskStatus:    'PASSED' | 'FAILED' | 'WARNINGS' | 'ERROR' | 'TIMEOUT' | 'IN_PROGRESS' | 'PENDING'
AgentRole:     'QA' | 'DEV' | 'CODE_REVIEW' | 'PM' | 'GENERAL'
Severity:      'critical' | 'error' | 'warning' | 'info'
ErrorChannel:  'logs' | 'slack' | 'sentry' | 'webhook'
```

## Conventions

- Functional components with hooks, no class components
- Feature-based folder structure (api/, components/, hooks/, types per feature)
- Axios for HTTP, react-query for server state, Zustand for UI state
- Tailwind utility classes, dark: prefix for dark mode
- Framer Motion for animations (page transitions, expand/collapse, stagger)
- User communicates in Ukrainian
