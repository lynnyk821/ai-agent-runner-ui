# Pulse UI

Control panel for the [AI Agent Runner](https://github.com/lynnyk/ai-agent-runner) platform. Dashboard for managing multi-agent task execution, reviewing results, and running admin operations.

## Features

- **Agent Task Runner** — Submit tasks to QA, DEV, CODE_REVIEW, PM, GENERAL agents with multi-agent pipeline support
- **Task History** — Browse agent execution log with steps timeline, screenshots, and generated responses
- **Agent Configuration** — View and manage agent settings (model, timeout, budget, tools)
- **Operations Console** — Elasticsearch sync, data cleanup, and other admin operations from data-access-api
- **Error Log** — System errors from logs, Slack, Sentry, webhooks with filtering, pagination, and thread grouping
- **Integration Status** — Slack, Shortcut, Sentry connection monitoring
- **Darcula Theme** — JetBrains-inspired dark mode with warm grays and #CC7832 orange accent

## Quick Start

```bash
npm install
npm run dev       # http://localhost:5173
```

Requires the backend running on port 8080 for API calls. Without it, the UI works with mock data.

## Tech Stack

- React 19 + TypeScript
- Vite 7
- Tailwind CSS 4 (Darcula color overrides)
- Framer Motion
- Zustand 5
- React Router 7

## Backend

- **ai-agent-runner** (Spring Boot 4 / Java 21) — agent orchestration, Shortcut/Slack integrations
- **data-access-api** (Spring Boot 3.3 / Java 17) — THT platform API, Elasticsearch sync, test operations
