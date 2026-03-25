import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchConfig,
  updateGlobalConfig,
  updateAgentConfig,
  fetchAgentInstructions,
  saveAgentInstructions,
  fetchGitHubConnection,
  getGitHubAuthorizeUrl,
  exchangeGitHubCode,
  disconnectGitHub,
  fetchRepos,
  addRepo,
  addLocalRepo,
  deleteRepo,
  pullRepo,
  updateIntegrationSecrets,
} from '../api/settings.ts';
import type { GlobalConfig, AgentConfig, AddRepoRequest, AddLocalRepoRequest } from '../types.ts';
import type { AgentRole, IntegrationType } from '../../../types/index.ts';

// --- Config ---

export function useConfig() {
  return useQuery({
    queryKey: ['config'],
    queryFn: fetchConfig,
  });
}

export function useUpdateGlobal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (config: GlobalConfig) => updateGlobalConfig(config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['config'] });
    },
  });
}

// --- Agents ---

export function useUpdateAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ role, config }: { role: AgentRole; config: Partial<AgentConfig> }) =>
      updateAgentConfig(role, config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['config'] });
    },
  });
}

export function useAgentInstructions(role: AgentRole | null) {
  return useQuery({
    queryKey: ['agent-instructions', role],
    queryFn: () => fetchAgentInstructions(role!),
    enabled: !!role,
  });
}

export function useSaveInstructions() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ role, content }: { role: AgentRole; content: string }) =>
      saveAgentInstructions(role, content),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['agent-instructions', variables.role] });
    },
  });
}

// --- GitHub connection ---

export function useGitHubConnection() {
  return useQuery({
    queryKey: ['github-connection'],
    queryFn: fetchGitHubConnection,
  });
}

export function useGitHubAuthorizeUrl() {
  return useQuery({
    queryKey: ['github-authorize-url'],
    queryFn: getGitHubAuthorizeUrl,
    staleTime: 5 * 60 * 1000,
  });
}

export function useExchangeGitHubCode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => exchangeGitHubCode(code),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github-connection'] });
    },
  });
}

export function useDisconnectGitHub() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: disconnectGitHub,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['github-connection'] });
      queryClient.invalidateQueries({ queryKey: ['config'] });
    },
  });
}

// --- Repos ---

export function useRepos() {
  return useQuery({
    queryKey: ['repos'],
    queryFn: fetchRepos,
    refetchInterval: (query) => {
      const repos = query.state.data;
      const hasCloning = repos?.some((r) => r.status === 'cloning');
      return hasCloning ? 3000 : false;
    },
  });
}

export function useAddRepo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: AddRepoRequest) => addRepo(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repos'] });
    },
  });
}

export function useAddLocalRepo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: AddLocalRepoRequest) => addLocalRepo(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repos'] });
    },
  });
}

export function useDeleteRepo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteRepo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repos'] });
    },
  });
}

export function usePullRepo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => pullRepo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['repos'] });
    },
  });
}

// --- Integrations ---

export function useUpdateIntegration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ type, secrets }: { type: IntegrationType; secrets: Record<string, string> }) =>
      updateIntegrationSecrets(type, secrets),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['config'] });
    },
  });
}
