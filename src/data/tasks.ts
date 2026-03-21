import type { AgentRole, TaskStatus } from '../types/index.ts';

export type TaskSource = 'shortcut' | 'slack' | 'manual';

export interface AgentTask {
  id: string;
  type: AgentRole;
  description: string;
  status: TaskStatus;
  source: TaskSource;
  sourceId?: string;
  response?: string;
  errorMessage?: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  durationSec: number;
  createdAt: string;
  completedAt?: string;
}

export const agentTasks: AgentTask[] = [
  {
    id: 'task-091',
    type: 'QA',
    description: 'POST /api/common/resume/pdf | MultipartException — investigate Sentry issue',
    status: 'PASSED',
    source: 'shortcut',
    sourceId: '38503',
    response: `**QA_STATUS: investigated**

## Summary
Tested the resume upload endpoint \`POST /api/common/resume/pdf\`. The issue reproduces consistently with files over 1MB (not 5MB as reported — the actual limit is 1MB).

## Steps to Reproduce
1. Navigate to /candidates/new
2. Fill required fields
3. Upload a PDF file > 1MB
4. Click "Save"
5. → 500 Internal Server Error

## Root Cause
Spring's \`multipart.max-file-size\` is set to **1MB** in \`application.yml\`. The \`ResumeController\` has no \`@ExceptionHandler\` for \`MaxUploadSizeExceededException\`, causing unhandled 500.

## Suggested Fix
\`\`\`yaml
spring:
  servlet:
    multipart:
      max-file-size: 20MB
      max-request-size: 25MB
\`\`\`

Add exception handler returning 413.

## Environment
- Tested on: staging
- 3 screenshots attached`,
    model: 'claude-sonnet-4-6',
    inputTokens: 12400,
    outputTokens: 3200,
    costUsd: 0.82,
    durationSec: 85,
    createdAt: '2026-03-18T14:30:00Z',
    completedAt: '2026-03-18T14:31:25Z',
  },
  {
    id: 'task-089',
    type: 'CODE_REVIEW',
    description: 'Review duplicate apply endpoint — CustomApiException flooding Sentry',
    status: 'WARNINGS',
    source: 'shortcut',
    sourceId: '38502',
    response: `**REVIEW_STATUS: changes_requested**

## Issues Found

1. **No idempotency check** — duplicate POST causes 500 instead of 409
2. **Exception leaks internal state** — CustomApiException message exposed to client
3. **Missing client-side debounce** — apply button has no loading state

## Suggested Changes
Add \`existsByCandidateIdAndJobId()\` check before insert. Return 409 for duplicates.`,
    model: 'claude-sonnet-4-6',
    inputTokens: 8900,
    outputTokens: 2100,
    costUsd: 0.54,
    durationSec: 62,
    createdAt: '2026-03-18T16:00:00Z',
    completedAt: '2026-03-18T16:01:02Z',
  },
  {
    id: 'task-087',
    type: 'DEV',
    description: 'Implement password reset flow',
    status: 'PASSED',
    source: 'shortcut',
    sourceId: '38490',
    response: `**DEV_STATUS: completed**

## Implementation Summary
Added full password reset flow. 6 files created, all tests passing. Ready for code review.`,
    model: 'claude-sonnet-4-6',
    inputTokens: 15600,
    outputTokens: 8400,
    costUsd: 1.44,
    durationSec: 340,
    createdAt: '2026-03-17T10:00:00Z',
    completedAt: '2026-03-17T10:45:40Z',
  },
  {
    id: 'task-085',
    type: 'QA',
    description: 'Test login flow on staging after auth middleware update',
    status: 'FAILED',
    source: 'slack',
    response: `**QA_STATUS: failed**

## Failure
Login is broken on staging. New auth middleware requires X-Auth-Token header but the frontend is not sending it. Session-based auth no longer works.

## Impact: Critical — all users locked out of staging.`,
    model: 'claude-sonnet-4-6',
    inputTokens: 9800,
    outputTokens: 1800,
    costUsd: 0.58,
    durationSec: 45,
    createdAt: '2026-03-17T08:00:00Z',
    completedAt: '2026-03-17T08:00:45Z',
  },
  {
    id: 'task-083',
    type: 'PM',
    description: 'Summarize sprint-42 open tasks and blockers',
    status: 'PASSED',
    source: 'slack',
    response: `**PM_STATUS: completed**

## Sprint-42 Summary
- **Done:** 15/23 (65%)
- **In Progress:** 5
- **Blocked:** 3 (all waiting on payment gateway API access)

### Blockers
1. Payment gateway sandbox credentials not received
2. Blocks: #38450, #38451, #38455

### Recommendation
Escalate payment gateway access request — sprint goal at risk.`,
    model: 'claude-sonnet-4-6',
    inputTokens: 5400,
    outputTokens: 1200,
    costUsd: 0.32,
    durationSec: 28,
    createdAt: '2026-03-16T14:00:00Z',
    completedAt: '2026-03-16T14:00:28Z',
  },
  {
    id: 'task-080',
    type: 'QA',
    description: 'Verify Slack notification delivery for completed agent tasks',
    status: 'PASSED',
    source: 'manual',
    response: `**QA_STATUS: passed**

Slack notifications working correctly. Task completion message delivered to thread within 2 seconds.`,
    model: 'claude-sonnet-4-6',
    inputTokens: 4200,
    outputTokens: 800,
    costUsd: 0.24,
    durationSec: 22,
    createdAt: '2026-03-15T16:00:00Z',
    completedAt: '2026-03-15T16:00:32Z',
  },
];
