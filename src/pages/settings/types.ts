import type { AgentRole, IntegrationType } from '../../types';

// --- Global ---

export interface GlobalConfig {
  classifierModel: string;
  maxConcurrentAgents: number;
}

// --- GitHub connection (for private repo access) ---

export type GitHubConnectionStatus = 'connected' | 'disconnected';

export interface GitHubConnection {
  status: GitHubConnectionStatus;
  account: string | null;
  avatarUrl: string | null;
}

// --- Repositories ---

export type RepoStatus = 'cloning' | 'ready' | 'error';

export interface Repo {
  id: string;
  name: string;
  gitUrl: string;
  branch: string;
  status: RepoStatus;
  localPath: string | null;
  lastPulledAt: string | null;
  errorMessage: string | null;
}

export interface AddRepoRequest {
  name: string;
  gitUrl: string;
  branch: string;
}

export interface AddLocalRepoRequest {
  name: string;
  localPath: string;
}

// --- Integrations ---

export interface IntegrationSecret {
  key: string;
  label: string;
  value: string;
  masked: boolean;
}

export interface IntegrationConfig {
  type: IntegrationType;
  name: string;
  enabled: boolean;
  configured: boolean;
  status: 'connected' | 'disconnected' | 'error';
  lastSync: string | null;
  secrets: IntegrationSecret[];
}

// --- Agents ---

export interface AgentConfig {
  model: string;
  timeoutMinutes: number;
  maxBudgetUsd: number;
  allowedTools: string;
}

// --- Full config response ---

export interface BackendIntegrationConfig {
  enabled: boolean;
  configured: boolean;
  defaultAgentType: string;
}

export interface SettingsConfig {
  global: GlobalConfig;
  integrations: Record<string, BackendIntegrationConfig> | null;
  agents: Record<string, AgentConfig>;
}

// --- Constants ---

export const CLASSIFIER_MODELS = [
  { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5' },
  { value: 'claude-sonnet-4-6-20250514', label: 'Claude Sonnet 4.6' },
  { value: 'claude-opus-4-6-20250514', label: 'Claude Opus 4.6' },
] as const;

export const AGENT_MODELS = [
  { value: 'claude-sonnet-4-6-20250514', label: 'Claude Sonnet 4.6' },
  { value: 'claude-opus-4-6-20250514', label: 'Claude Opus 4.6' },
  { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5' },
] as const;

export const AGENT_ROLES: AgentRole[] = ['QA', 'DEV', 'CODE_REVIEW', 'PM', 'BASE_AGENT'];

export const INTEGRATION_SECRETS_MAP: Record<IntegrationType, { key: string; label: string }[]> = {
  github: [
    { key: 'personal-access-token', label: 'Personal Access Token' },
  ],
  slack: [
    { key: 'bot-token', label: 'Bot Token' },
    { key: 'app-token', label: 'App Token' },
  ],
  shortcut: [
    { key: 'api-token', label: 'API Token' },
    { key: 'webhook-secret', label: 'Webhook Secret' },
  ],
  sentry: [
    { key: 'auth-token', label: 'Auth Token' },
  ],
};
