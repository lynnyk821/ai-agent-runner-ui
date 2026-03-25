# Backend: GitHub OAuth + Repository Cloning

## Overview

Pulse agents need access to source code for tasks like code review, QA, and dev work. Users connect their GitHub account via OAuth, then paste repository URLs to clone them on the server. Agents access code through local file paths.

**Flow:** Click "Connect GitHub" → authorize on GitHub → paste repo URL → server clones via OAuth token → agent reads files.

---

## 1. OAuth App Setup (one-time, done by Pulse developer)

Go to `https://github.com/settings/developers` → **OAuth Apps** → **New OAuth App**:

| Field | Value |
|---|---|
| Application name | `Pulse` |
| Homepage URL | `http://localhost:5173` |
| Authorization callback URL | `http://localhost:5173/settings/github/callback` |

After creation, save:
- **Client ID**
- **Client Secret** (generate one)

These go into backend config (`application-local.yml`):
```yaml
agent-runner:
  github:
    enabled: true
    client-id: Ov23li...
    client-secret: abc123...
    repos-base-path: /home/user/repos
    frontend-url: http://localhost:5173
```

---

## 2. OAuth Flow (how it works)

```
Frontend                        Backend                         GitHub
   │                              │                               │
   ├─ GET /authorize ────────────►│                               │
   │◄─ { url: "github.com/..." } │                               │
   │                              │                               │
   ├─ redirect user ──────────────┼──────────────────────────────►│
   │                              │    user clicks "Authorize"    │
   │◄─ redirect with ?code=xxx ──┼───────────────────────────────┤
   │                              │                               │
   ├─ POST /callback { code } ──►│                               │
   │                              ├─ exchange code for token ────►│
   │                              │◄─ access_token ──────────────┤
   │                              ├─ GET /user (fetch profile) ──►│
   │                              │◄─ { login, avatar_url } ─────┤
   │                              ├─ save to DB                   │
   │◄─ { status, account, ... } ─┤                               │
```

**Key point:** The callback URL is on the **frontend** (`/settings/github/callback`). Frontend receives the `code` from GitHub, then sends it to backend via `POST /api/integrations/github/callback`.

---

## 3. Database Schema

```sql
-- GitHub OAuth connection (one per user)
CREATE TABLE github_connection (
    id              BIGSERIAL    PRIMARY KEY,
    account         VARCHAR(255) NOT NULL,
    avatar_url      VARCHAR(512),
    access_token    TEXT         NOT NULL,
    status          VARCHAR(20)  NOT NULL DEFAULT 'connected',
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Cloned repositories (unchanged)
CREATE TABLE repo (
    id              BIGSERIAL    PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    git_url         VARCHAR(512) NOT NULL UNIQUE,
    branch          VARCHAR(100) NOT NULL DEFAULT 'main',
    status          VARCHAR(20)  NOT NULL DEFAULT 'cloning',
    local_path      VARCHAR(512),
    error_message   TEXT,
    last_pulled_at  TIMESTAMP,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);
```

### Status values

| Table | Column | Values |
|---|---|---|
| `github_connection` | `status` | `connected`, `disconnected` |
| `repo` | `status` | `cloning`, `ready`, `error` |

---

## 4. API Endpoints

### GitHub Connection

#### `GET /api/integrations/github`

Returns current connection status.

**Response (connected):**
```json
{
  "status": "connected",
  "account": "lynnyk821",
  "avatarUrl": "https://avatars.githubusercontent.com/u/1234567?v=4"
}
```

**Response (disconnected):**
```json
{
  "status": "disconnected",
  "account": null,
  "avatarUrl": null
}
```

---

#### `GET /api/integrations/github/authorize`

Returns the GitHub OAuth authorization URL. Frontend redirects the user to this URL.

**Response:**
```json
{
  "url": "https://github.com/login/oauth/authorize?client_id=Ov23li...&scope=repo&redirect_uri=http://localhost:5173/settings/github/callback"
}
```

---

#### `POST /api/integrations/github/callback`

Frontend sends the OAuth code received from GitHub. Backend exchanges it for an access token.

**Request:**
```json
{
  "code": "abc123def456"
}
```

**Response:**
```json
{
  "status": "connected",
  "account": "lynnyk821",
  "avatarUrl": "https://avatars.githubusercontent.com/u/1234567?v=4"
}
```

---

#### `DELETE /api/integrations/github`

Disconnects GitHub (marks connection as "disconnected" in DB). Does not revoke token on GitHub.

**Response:** `204 No Content`

---

### Repositories

#### `GET /api/repos`

Returns all cloned repositories.

**Response:**
```json
[
  {
    "id": 1,
    "name": "ai-agent-runner",
    "gitUrl": "https://github.com/lynnyk821/ai-agent-runner.git",
    "branch": "main",
    "status": "ready",
    "localPath": "/home/user/repos/ai-agent-runner",
    "lastPulledAt": "2026-03-25T14:30:00Z",
    "errorMessage": null,
    "createdAt": "2026-03-25T14:00:00Z"
  }
]
```

---

#### `POST /api/repos`

Clone a repository. Returns immediately, cloning happens async.

**Request:**
```json
{
  "name": "pulse-ui",
  "gitUrl": "https://github.com/lynnyk821/ai-agent-runner-ui.git",
  "branch": "main"
}
```

**Response:** `202 Accepted`
```json
{
  "id": 2,
  "name": "pulse-ui",
  "gitUrl": "https://github.com/lynnyk821/ai-agent-runner-ui.git",
  "branch": "main",
  "status": "cloning",
  "localPath": null,
  "lastPulledAt": null,
  "errorMessage": null,
  "createdAt": "2026-03-25T15:00:00Z"
}
```

**Note:** Frontend should poll `GET /api/repos` to see when status changes from `cloning` to `ready` or `error`.

---

#### `POST /api/repos/{id}/pull`

Pull latest changes for a cloned repo.

**Response:** `202 Accepted`

---

#### `DELETE /api/repos/{id}`

Remove a cloned repo (deletes files + DB record).

**Response:** `204 No Content`

---

## 5. Frontend Implementation Guide

### Connect GitHub flow

1. User clicks "Connect GitHub" in Settings
2. Frontend calls `GET /api/integrations/github/authorize`
3. Frontend redirects user to the returned URL (`window.location.href = url`)
4. User authorizes on GitHub
5. GitHub redirects back to `http://localhost:5173/settings/github/callback?code=xxx`
6. Frontend reads `code` from URL params
7. Frontend sends `POST /api/integrations/github/callback` with `{ "code": "xxx" }`
8. Backend returns connection info → frontend shows "Connected: lynnyk821"
9. Frontend redirects to `/settings`

### New route needed

Add a route `/settings/github/callback` that:
1. Reads `code` from query params
2. Sends it to `POST /api/integrations/github/callback`
3. Redirects to `/settings`

### API changes from previous spec

| Old (GitHub App) | New (OAuth) |
|---|---|
| `GET /api/integrations/github/install-url` | `GET /api/integrations/github/authorize` |
| Response had `appSlug` field | No `appSlug` — not needed |
| Callback was `GET` (redirect from GitHub) | Callback is `POST` (frontend sends code) |
| `GitHubConnection.appSlug` | Removed |

### Updated TypeScript types

```typescript
interface GitHubConnection {
  status: 'connected' | 'disconnected';
  account: string | null;
  avatarUrl: string | null;
  // appSlug removed
}
```

---

## 6. Security Notes

- **Client Secret**: stored on backend only, never exposed to frontend
- **Access Token**: stored in DB, used for git clone/pull operations
- **Clone URLs**: token is injected into URL only during clone/pull, then removed from `.git/config`
- **Scope**: `repo` scope gives read/write to all repos (public + private). This is a GitHub limitation — there's no read-only scope for private repos via OAuth.
