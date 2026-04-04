import type { AgentConfig } from '../types/index.ts';

export const agents: AgentConfig[] = [
  {
    role: 'QA',
    model: 'claude-sonnet-4-6',
    timeoutMinutes: 10,
    maxBudget: 5.0,
    allowedTools: ['Read', 'mcp__playwright__*', 'mcp__postgres__*'],
    status: 'active',
  },
  {
    role: 'DEV',
    model: 'claude-sonnet-4-6',
    timeoutMinutes: 15,
    maxBudget: 8.0,
    allowedTools: ['Read', 'Edit', 'Write', 'Bash', 'mcp__postgres__*'],
    status: 'active',
  },
  {
    role: 'CODE_REVIEW',
    model: 'claude-sonnet-4-6',
    timeoutMinutes: 10,
    maxBudget: 5.0,
    allowedTools: ['Read', 'Bash'],
    status: 'active',
  },
  {
    role: 'PM',
    model: 'claude-sonnet-4-6',
    timeoutMinutes: 8,
    maxBudget: 3.0,
    allowedTools: ['Read', 'mcp__postgres__*'],
    status: 'active',
  },
  {
    role: 'BASE_AGENT',
    model: 'claude-sonnet-4-6',
    timeoutMinutes: 10,
    maxBudget: 5.0,
    allowedTools: ['Read', 'Bash', 'mcp__postgres__*'],
    status: 'inactive',
  },
];
