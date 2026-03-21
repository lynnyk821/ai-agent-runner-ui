import type { AgentRole, TaskStatus } from '../../types';

export type TaskSource = 'shortcut' | 'slack' | 'manual';

export interface TaskListItem {
  id: string;
  type: AgentRole;
  description: string;
  status: TaskStatus;
  source: TaskSource;
  sourceId?: string;
  model: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  costUsd: number | null;
  durationSec: number | null;
  createdAt: string;
  completedAt: string | null;
  rerunCount: number;
}

export interface TaskRerun {
  id: string;
  status: TaskStatus;
  costUsd: number | null;
  durationSec: number | null;
  createdAt: string;
  completedAt: string | null;
  approved: boolean;
}

export interface TaskDetail extends TaskListItem {
  response: string | null;
  errorMessage: string | null;
  storyType: string | null;
  externalLinks: string[];
  reruns: TaskRerun[];
  hasActiveRerun: boolean;
  approved: boolean;
  parentTaskId: string | null;
}

export interface TaskPage {
  items: TaskListItem[];
  total: number;
  page: number;
  size: number;
}

export interface TaskListParams {
  status?: TaskStatus;
  type?: AgentRole;
  source?: TaskSource;
  page?: number;
  size?: number;
}

export interface RerunResponse {
  taskId: string;
}

export interface ApproveResponse {
  approved: boolean;
}
