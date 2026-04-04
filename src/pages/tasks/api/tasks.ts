import { apiClient } from '../../../api/client.ts';
import type { AgentRole, TaskStatus } from '../../../types/index.ts';
import type { TaskListItem, TaskDetail, TaskRerun, TaskPage, TaskSource, TaskListParams, RerunResponse, ApproveResponse } from '../types.ts';

// --- Backend DTOs ---

type BackendTaskType = 'QA_REVIEW' | 'DEV_TASK' | 'CODE_REVIEW' | 'PM_TASK' | 'BASE_AGENT';
type BackendTaskSource = 'API' | 'SHORTCUT' | 'SLACK';

interface BackendTaskListItem {
  id: number;
  type: BackendTaskType;
  description: string | null;
  status: TaskStatus;
  source: BackendTaskSource | null;
  sourceId: string | null;
  model: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  estimatedCost: number | null;
  durationSec: number | null;
  createdAt: string;
  completedAt: string | null;
  rerunCount: number | null;
}

interface BackendRerun {
  id: number;
  status: TaskStatus;
  estimatedCost: number | null;
  durationSec: number | null;
  createdAt: string;
  completedAt: string | null;
  approved: boolean | null;
}

interface BackendTaskDetail extends BackendTaskListItem {
  rawOutput: string | null;
  errorMessage: string | null;
  storyType: string | null;
  externalLinks: string[] | null;
  reruns: BackendRerun[] | null;
  hasActiveRerun: boolean | null;
  approved: boolean | null;
  parentTaskId: number | null;
}

interface BackendPageResponse<T> {
  content: T[];
  totalElements: number;
  page: number;
  size: number;
}

// --- Mappers ---

const typeMap: Record<BackendTaskType, AgentRole> = {
  QA_REVIEW: 'QA',
  DEV_TASK: 'DEV',
  CODE_REVIEW: 'CODE_REVIEW',
  PM_TASK: 'PM',
  BASE_AGENT: 'BASE_AGENT',
};

const typeMapReverse: Record<AgentRole, BackendTaskType> = {
  QA: 'QA_REVIEW',
  DEV: 'DEV_TASK',
  CODE_REVIEW: 'CODE_REVIEW',
  PM: 'PM_TASK',
  BASE_AGENT: 'BASE_AGENT',
};

const sourceMap: Record<BackendTaskSource, TaskSource> = {
  API: 'manual',
  SHORTCUT: 'shortcut',
  SLACK: 'slack',
};

const sourceMapReverse: Record<TaskSource, BackendTaskSource> = {
  manual: 'API',
  shortcut: 'SHORTCUT',
  slack: 'SLACK',
};

function mapTaskListItem(item: BackendTaskListItem): TaskListItem {
  return {
    id: `TASK-${item.id}`,
    type: typeMap[item.type] ?? 'BASE_AGENT',
    description: item.description ?? '',
    status: item.status,
    source: item.source ? sourceMap[item.source] : 'manual',
    sourceId: item.sourceId ?? undefined,
    model: item.model,
    inputTokens: item.inputTokens,
    outputTokens: item.outputTokens,
    costUsd: item.estimatedCost,
    durationSec: item.durationSec,
    createdAt: item.createdAt,
    completedAt: item.completedAt,
    rerunCount: item.rerunCount ?? 0,
  };
}

function mapRerun(item: BackendRerun): TaskRerun {
  return {
    id: `TASK-${item.id}`,
    status: item.status,
    costUsd: item.estimatedCost,
    durationSec: item.durationSec,
    createdAt: item.createdAt,
    completedAt: item.completedAt,
    approved: item.approved ?? false,
  };
}

function mapTaskDetail(item: BackendTaskDetail): TaskDetail {
  return {
    ...mapTaskListItem(item),
    response: item.rawOutput ?? null,
    errorMessage: item.errorMessage ?? null,
    storyType: item.storyType ?? null,
    externalLinks: Array.isArray(item.externalLinks)
      ? item.externalLinks
      : item.externalLinks ? [item.externalLinks] : [],
    reruns: Array.isArray(item.reruns) ? item.reruns.map(mapRerun) : [],
    hasActiveRerun: item.hasActiveRerun ?? false,
    approved: item.approved ?? false,
    parentTaskId: item.parentTaskId ? `TASK-${item.parentTaskId}` : null,
  };
}

// --- API functions ---

export async function runAgent(
  type: AgentRole,
  description: string,
): Promise<{ taskId: number; role: string; status: string }> {
  const { data } = await apiClient.post<{ taskId: number; role: string; status: string }>(
    '/api/agents/run',
    { type, description },
  );
  return data;
}

export async function replyToTask(
  taskId: number,
  message: string,
): Promise<{ taskId: number; status: string }> {
  const { data } = await apiClient.post<{ taskId: number; status: string }>(
    `/api/agents/tasks/${taskId}/reply`,
    { message },
  );
  return data;
}

export async function fetchTasks(params?: TaskListParams): Promise<TaskPage> {
  const queryParams: Record<string, string> = {};

  if (params?.status) queryParams.status = params.status;
  if (params?.type) queryParams.type = typeMapReverse[params.type];
  if (params?.source) queryParams.source = sourceMapReverse[params.source];
  if (params?.page != null) queryParams.page = String(params.page);
  if (params?.size != null) queryParams.size = String(params.size);

  const { data } = await apiClient.get<BackendPageResponse<BackendTaskListItem>>(
    '/api/agents/tasks',
    { params: queryParams },
  );

  return {
    items: data.content.map(mapTaskListItem),
    total: data.totalElements,
    page: data.page,
    size: data.size,
  };
}

export async function fetchTask(taskId: string): Promise<TaskDetail> {
  const numericId = taskId.replace(/^TASK-/, '');
  const { data } = await apiClient.get<BackendTaskDetail>(`/api/agents/tasks/${numericId}`);
  return mapTaskDetail(data);
}

export async function rerunTask(type: AgentRole, description: string, parentTaskId?: string, additionalContext?: string): Promise<RerunResponse> {
  const numericParentId = parentTaskId ? Number(parentTaskId.replace(/^TASK-/, '')) : undefined;
  const { data } = await apiClient.post<{ taskId: number; type: string; status: string; createdAt: string }>(
    '/api/agents/run',
    { type, description, parentTaskId: numericParentId, additionalContext: additionalContext || undefined },
  );
  return { taskId: `TASK-${data.taskId}` };
}

export async function approveTask(taskId: string): Promise<ApproveResponse> {
  const numericId = taskId.replace(/^TASK-/, '');
  const { data } = await apiClient.post<ApproveResponse>(`/api/agents/tasks/${numericId}/approve`);
  return data;
}

export async function deleteTask(taskId: string): Promise<void> {
  const numericId = taskId.replace(/^TASK-/, '');
  await apiClient.delete(`/api/agents/tasks/${numericId}`);
}

export async function bulkDeleteTasks(taskIds: string[]): Promise<{ deleted: number }> {
  const numericIds = taskIds.map((id) => Number(id.replace(/^TASK-/, '')));
  const { data } = await apiClient.post<{ deleted: number }>('/api/agents/tasks/bulk-delete', { taskIds: numericIds });
  return data;
}

