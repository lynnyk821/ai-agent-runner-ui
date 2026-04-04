export type TaskStatus = 'PASSED' | 'FAILED' | 'WARNINGS' | 'INVESTIGATED' | 'ERROR' | 'TIMEOUT' | 'IN_PROGRESS' | 'PENDING';

export type AgentRole = 'QA' | 'DEV' | 'CODE_REVIEW' | 'PM' | 'BASE_AGENT';

export type Severity = 'critical' | 'error' | 'warning' | 'info';

export type IntegrationType = 'github' | 'slack' | 'shortcut' | 'sentry';

export interface Report {
  id: string;
  type: AgentRole;
  description: string;
  status: TaskStatus;
  duration: string;
  cost: string;
  source: string;
  createdAt: string;
}

export interface AgentConfig {
  role: AgentRole;
  model: string;
  timeoutMinutes: number;
  maxBudget: number;
  allowedTools: string[];
  status: 'active' | 'inactive';
}

export interface Integration {
  name: string;
  type: IntegrationType;
  enabled: boolean;
  status: 'connected' | 'disconnected' | 'error';
  lastSync: string | null;
}

export type ErrorChannel = 'logs' | 'slack' | 'sentry' | 'webhook';

export interface SystemError {
  id: string;
  message: string;
  source: string;
  severity: Severity;
  channel: ErrorChannel;
  createdAt: string;
  acknowledged: boolean;
  threadId?: string;
  parentId?: string;
}

export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

// Error Triage types

export type TicketStatus = 'draft' | 'approved' | 'rejected' | 'created';

export interface TicketDraft {
  id: string;
  title: string;
  description: string;
  checklist: string[];
  externalLinks: { label: string; url: string }[];
  type: 'Bug' | 'Chore' | 'Feature';
  severity: Severity;
  epic?: string;
  team?: string;
  status: TicketStatus;
}

export interface ErrorCluster {
  id: string;
  pattern: string;
  errors: SystemError[];
  firstSeen: string;
  lastSeen: string;
  count: number;
  source: string;
  sentryUrl?: string;
  ticket: TicketDraft;
}

// Code Review types

export type DiffLineType = 'addition' | 'deletion' | 'context' | 'hunk-header';

export interface DiffLine {
  type: DiffLineType;
  oldLine: number | null;
  newLine: number | null;
  content: string;
}

export interface ReviewComment {
  id: string;
  filePath: string;
  lineNumber: number;
  severity: Severity;
  agentRole: AgentRole;
  message: string;
  suggestion?: string;
  createdAt: string;
}

export interface DiffFile {
  path: string;
  language: string;
  additions: number;
  deletions: number;
  lines: DiffLine[];
  comments: ReviewComment[];
}

export interface PullRequest {
  id: string;
  number: number;
  title: string;
  description: string;
  author: string;
  sourceBranch: string;
  targetBranch: string;
  status: 'open' | 'merged' | 'closed';
  reviewStatus: TaskStatus;
  files: DiffFile[];
  createdAt: string;
}
