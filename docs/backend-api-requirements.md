# Backend API Requirements for Pulse UI

## What frontend needs from ai-agent-runner

### 1. GET /api/agents/tasks — Task list

Returns paginated list of tasks with result data joined.

```json
{
  "content": [
    {
      "id": 91,
      "type": "QA_REVIEW",
      "description": "POST /api/common/resume/pdf | MultipartException",
      "status": "PASSED",
      "source": "SHORTCUT",
      "sourceId": "38503",
      "model": "claude-sonnet-4-6",
      "inputTokens": 12400,
      "outputTokens": 3200,
      "estimatedCost": 0.82,
      "durationSec": 85,
      "createdAt": "2026-03-18T14:30:00Z",
      "completedAt": "2026-03-18T14:31:25Z"
    }
  ],
  "totalElements": 42,
  "page": 0,
  "size": 20
}
```

**Notes:**
- `status` — comes from result if exists, otherwise from task (PENDING/IN_PROGRESS)
- `model`, `inputTokens`, `outputTokens`, `estimatedCost`, `durationSec`, `completedAt` — from AgentTaskResultEntity
- Result fields can be null for PENDING/IN_PROGRESS tasks

**Query params (optional, for later):**
- `status` — filter by status
- `type` — filter by task type
- `source` — filter by source (API, SHORTCUT, SLACK)
- `page`, `size` — pagination

### 2. GET /api/agents/tasks/{id} — Task detail

Returns single task with full result data.

```json
{
  "id": 91,
  "type": "QA_REVIEW",
  "description": "POST /api/common/resume/pdf | MultipartException",
  "status": "PASSED",
  "source": "SHORTCUT",
  "sourceId": "38503",
  "rawOutput": "**QA_STATUS: investigated**\n\n## Summary\n...",
  "errorMessage": null,
  "model": "claude-sonnet-4-6",
  "inputTokens": 12400,
  "outputTokens": 3200,
  "estimatedCost": 0.82,
  "durationSec": 85,
  "createdAt": "2026-03-18T14:30:00Z",
  "completedAt": "2026-03-18T14:31:25Z"
}
```

**Notes:**
- Same as list item but includes `rawOutput` and `errorMessage` (heavy fields, excluded from list)
- `rawOutput` = `AgentTaskResultEntity.rawOutput`
- `errorMessage` = `AgentTaskResultEntity.errorMessage`

### 3. Type mapping (backend → frontend)

| Backend TaskType | Frontend AgentRole |
|---|---|
| QA_REVIEW | QA |
| DEV_TASK | DEV |
| CODE_REVIEW | CODE_REVIEW |
| PM_TASK | PM |
| GENERAL_TASK | GENERAL |

| Backend TaskSource | Frontend TaskSource |
|---|---|
| API | manual |
| SHORTCUT | shortcut |
| SLACK | slack |

### 4. Backend should split description into clean fields

Currently `description` contains everything concatenated: story name + description + story type + external links.
Backend should return separate fields so frontend doesn't need to parse strings:

```json
{
  "description": "GET /api/v2/myaccount/jobposting/candidate/view/custom | MethodArgumentTypeMismatchException...",
  "storyType": "bug",
  "externalLinks": ["https://discovered-q7.sentry.io/issues/6900195674/events/..."]
}
```

Frontend will display:
- `description` — clean text, no metadata
- `storyType` — as a badge next to status
- `externalLinks` — clickable links under the description

### 5. Not needed for MVP

- Step-by-step execution tracking (no data on backend)
- Screenshot listing API (screenshots on filesystem, no index)
- "Post to Shortcut" action (backend does this automatically via ShortcutNotifier)

### 6. Nice to have (Phase 3+)

- `GET /api/agents/tasks/{id}/screenshots` — list screenshot files from filesystem
- WebSocket/SSE for live task status updates
- Task execution step tracking (new table agent_task_step)
