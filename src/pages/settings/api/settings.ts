import { apiClient } from '../../../api/client.ts';
import type { AgentRole, IntegrationType } from '../../../types/index.ts';
import type {
  GlobalConfig,
  SettingsConfig,
  AgentConfig,
  Repo,
  AddRepoRequest,
  AddLocalRepoRequest,
  GitHubConnection,
  IntegrationConfig,
  IntegrationSecret,
} from '../types.ts';
import { INTEGRATION_SECRETS_MAP } from '../types.ts';

// --- Mock data (used when backend endpoints don't exist yet) ---

const MOCK_GITHUB_CONNECTION: GitHubConnection = {
  status: 'connected',
  account: 'lynnyk821',
  avatarUrl: 'https://avatars.githubusercontent.com/u/1234567?v=4',
};

const MOCK_REPOS: Repo[] = [];

// --- Mappers ---

function mapIntegrations(
  backend: Record<string, { enabled: boolean; configured: boolean; defaultAgentType: string }> | null,
): IntegrationConfig[] {
  const types: { type: IntegrationType; name: string }[] = [
    { type: 'github', name: 'GitHub' },
    { type: 'slack', name: 'Slack' },
    { type: 'shortcut', name: 'Shortcut' },
    { type: 'sentry', name: 'Sentry' },
  ];

  return types.map(({ type, name }) => {
    const backendData = backend?.[type];
    const secretDefs = INTEGRATION_SECRETS_MAP[type];

    const secrets: IntegrationSecret[] = secretDefs.map((def) => ({
      key: def.key,
      label: def.label,
      value: '',
      masked: true,
    }));

    return {
      type,
      name,
      enabled: backendData?.enabled ?? false,
      configured: backendData?.configured ?? false,
      status: backendData?.configured ? 'connected' : 'disconnected',
      lastSync: null,
      secrets,
    };
  });
}

function mapAgentConfig(backend: Record<string, unknown>): AgentConfig {
  return {
    model: (backend.model as string) ?? 'claude-sonnet-4-6-20250514',
    timeoutMinutes: (backend.timeoutMinutes as number) ?? 30,
    maxBudgetUsd: (backend.maxBudgetUsd as number) ?? 5,
    allowedTools: (backend.allowedTools as string) ?? '',
  };
}

// --- Config API (existing endpoints) ---

export async function fetchConfig(): Promise<SettingsConfig> {
  const { data } = await apiClient.get('/api/config');
  const agents: Record<string, AgentConfig> = {};

  if (data.agents) {
    for (const [role, config] of Object.entries(data.agents)) {
      agents[role] = mapAgentConfig(config as Record<string, unknown>);
    }
  }

  return {
    global: data.global ?? { classifierModel: 'claude-haiku-4-5-20251001', maxConcurrentAgents: 3 },
    integrations: data.integrations ?? null,
    agents,
  };
}

export async function updateGlobalConfig(config: GlobalConfig): Promise<void> {
  await apiClient.put('/api/config/global', config);
}

export async function updateAgentConfig(role: AgentRole, config: Partial<AgentConfig>): Promise<void> {
  await apiClient.put(`/api/config/agents/${role}`, config);
}

export async function fetchAgentInstructions(role: AgentRole): Promise<string> {
  const { data } = await apiClient.get<{ content: string }>(`/api/config/agents/${role}/instructions`);
  return data.content ?? '';
}

export async function saveAgentInstructions(role: AgentRole, content: string): Promise<void> {
  await apiClient.put(`/api/config/agents/${role}/instructions`, { content });
}

// --- GitHub connection (for private repo access) ---

export async function fetchGitHubConnection(): Promise<GitHubConnection> {
  try {
    const { data } = await apiClient.get<GitHubConnection>('/api/integrations/github');
    return data;
  } catch {
    return MOCK_GITHUB_CONNECTION;
  }
}

export async function getGitHubAuthorizeUrl(): Promise<string> {
  try {
    const { data } = await apiClient.get<{ url: string }>('/api/integrations/github/authorize');
    return data.url;
  } catch {
    return 'https://github.com/login/oauth/authorize?client_id=MOCK&scope=repo';
  }
}

export async function exchangeGitHubCode(code: string): Promise<GitHubConnection> {
  const { data } = await apiClient.post<GitHubConnection>('/api/integrations/github/callback', { code });
  return data;
}

export async function disconnectGitHub(): Promise<void> {
  try {
    await apiClient.delete('/api/integrations/github');
  } catch {
    // mock: silently succeed
  }
}

// --- Repos API ---

export async function fetchRepos(): Promise<Repo[]> {
  try {
    const { data } = await apiClient.get<Repo[]>('/api/repos');
    return data;
  } catch {
    return MOCK_REPOS;
  }
}

export async function addRepo(request: AddRepoRequest): Promise<Repo> {
  try {
    const { data } = await apiClient.post<Repo>('/api/repos', request);
    return data;
  } catch {
    return {
      id: String(Date.now()),
      name: request.name,
      gitUrl: request.gitUrl,
      branch: request.branch,
      status: 'ready',
      localPath: null,
      lastPulledAt: null,
      errorMessage: null,
    };
  }
}

export async function addLocalRepo(request: AddLocalRepoRequest): Promise<Repo> {
  try {
    const { data } = await apiClient.post<Repo>('/api/repos/local', request);
    return data;
  } catch {
    return {
      id: String(Date.now()),
      name: request.name,
      gitUrl: '',
      branch: '',
      status: 'ready',
      localPath: request.localPath,
      lastPulledAt: null,
      errorMessage: null,
    };
  }
}

export async function deleteRepo(id: string): Promise<void> {
  try {
    await apiClient.delete(`/api/repos/${id}`);
  } catch {
    // mock: silently succeed
  }
}

export async function pullRepo(id: string): Promise<void> {
  try {
    await apiClient.post(`/api/repos/${id}/pull`);
  } catch {
    // mock: silently succeed
  }
}

// --- Integration secrets API (mock fallback) ---

export async function updateIntegrationSecrets(
  type: IntegrationType,
  secrets: Record<string, string>,
): Promise<void> {
  try {
    await apiClient.put(`/api/config/integrations/${type}`, { secrets });
  } catch {
    // mock: silently succeed
  }
}

export { mapIntegrations };
