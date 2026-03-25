# Backend API Requirements — Settings Page

> **GitHub + Repos:** See [backend-github-repos.md](./backend-github-repos.md) for full OAuth + repository cloning spec.

## Config API (existing)

### GET /api/config
Returns full configuration: global settings, integrations status, agent configs.

### PUT /api/config/agents/{role}
Updates agent configuration (model, timeout, budget).

### GET /api/config/agents/{role}/instructions
### PUT /api/config/agents/{role}/instructions
Agent instructions CRUD (not used in UI currently).

## Integration Secrets API

### PUT /api/config/integrations/{type}
Saves/updates secrets for integrations (slack, shortcut, sentry).

| Type | Keys |
|------|------|
| slack | `bot-token`, `app-token` |
| shortcut | `api-token`, `webhook-secret` |
| sentry | `auth-token` |

> GitHub no longer uses secrets — uses OAuth token stored in `github_connection` table.

## Local Repos API (new)

### POST /api/repos/local
Register a local directory as a project repository (no cloning needed).

**Request:**
```json
{
  "name": "my-app",
  "localPath": "/home/user/projects/my-app"
}
```

**Response:** `202 Accepted`
```json
{
  "id": 5,
  "name": "my-app",
  "gitUrl": "",
  "branch": "",
  "status": "ready",
  "localPath": "/home/user/projects/my-app",
  "lastPulledAt": null,
  "errorMessage": null
}
```

Backend should validate that the path exists and is a directory.
