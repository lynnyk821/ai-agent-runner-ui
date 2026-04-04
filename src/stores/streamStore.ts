import { create } from 'zustand';
import type { AgentRole, TaskStatus } from '../types/index.ts';

export type StreamStatus = 'idle' | 'starting' | 'streaming' | 'completed' | 'failed';

export interface StreamEvent {
  id: number;
  type: 'status' | 'tool' | 'text' | 'tool_error' | 'result';
  timestamp: number;
  data: Record<string, unknown>;
}

export interface StreamResult {
  cost: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  duration: number | null;
  turns: number | null;
}

export interface ThreadMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  events: StreamEvent[];
  taskId: string | null;
  taskNumericId: number | null;
  agentRole: AgentRole | null;
  status: StreamStatus;
  taskStatus: TaskStatus | null;
  result: StreamResult | null;
}

interface StreamState {
  messages: ThreadMessage[];
  activeTaskNumericId: number | null;
  /** The task this thread belongs to (set on first message, reused for replies) */
  threadTaskNumericId: number | null;
  threadTaskId: string | null;
  threadAgentRole: AgentRole | null;

  sendMessage: (description: string, numericId: number, role: AgentRole) => void;
  addReply: (description: string) => void;
  addEvent: (event: Omit<StreamEvent, 'id' | 'timestamp'>) => void;
  setActiveStatus: (status: StreamStatus) => void;
  setActiveTaskStatus: (taskStatus: TaskStatus) => void;
  setActiveResult: (result: StreamResult) => void;
  reset: () => void;
}

const MAX_EVENTS = 200;
let eventCounter = 0;
let messageCounter = 0;

function getActiveAgent(messages: ThreadMessage[]): ThreadMessage | undefined {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'agent') return messages[i];
  }
  return undefined;
}

function updateActiveAgent(messages: ThreadMessage[], updater: (msg: ThreadMessage) => ThreadMessage): ThreadMessage[] {
  const result = [...messages];
  for (let i = result.length - 1; i >= 0; i--) {
    if (result[i].role === 'agent') {
      result[i] = updater(result[i]);
      break;
    }
  }
  return result;
}

export const useStreamStore = create<StreamState>()((set) => ({
  messages: [],
  activeTaskNumericId: null,
  threadTaskNumericId: null,
  threadTaskId: null,
  threadAgentRole: null,

  sendMessage: (description, numericId, role) => {
    eventCounter = 0;
    const userId = `msg-${++messageCounter}`;
    const agentId = `msg-${++messageCounter}`;
    set((s) => ({
      activeTaskNumericId: numericId,
      threadTaskNumericId: numericId,
      threadTaskId: `TASK-${numericId}`,
      threadAgentRole: role,
      messages: [
        ...s.messages,
        {
          id: userId,
          role: 'user',
          content: description,
          events: [],
          taskId: null,
          taskNumericId: null,
          agentRole: role,
          status: 'idle',
          taskStatus: null,
          result: null,
        },
        {
          id: agentId,
          role: 'agent',
          content: '',
          events: [],
          taskId: `TASK-${numericId}`,
          taskNumericId: numericId,
          agentRole: role,
          status: 'starting',
          taskStatus: 'PENDING',
          result: null,
        },
      ],
    }));
  },

  addReply: (description) => {
    eventCounter = 0;
    const userId = `msg-${++messageCounter}`;
    const agentId = `msg-${++messageCounter}`;
    set((s) => ({
      activeTaskNumericId: s.threadTaskNumericId,
      messages: [
        ...s.messages,
        {
          id: userId,
          role: 'user',
          content: description,
          events: [],
          taskId: null,
          taskNumericId: null,
          agentRole: s.threadAgentRole,
          status: 'idle',
          taskStatus: null,
          result: null,
        },
        {
          id: agentId,
          role: 'agent',
          content: '',
          events: [],
          taskId: s.threadTaskId,
          taskNumericId: s.threadTaskNumericId,
          agentRole: s.threadAgentRole,
          status: 'starting',
          taskStatus: 'PENDING',
          result: null,
        },
      ],
    }));
  },

  addEvent: (event) =>
    set((s) => {
      const entry: StreamEvent = { ...event, id: ++eventCounter, timestamp: Date.now() };
      return {
        messages: updateActiveAgent(s.messages, (msg) => {
          const events = [...msg.events, entry];
          // Accumulate text content
          let content = msg.content;
          if (event.type === 'text') {
            const text = String(event.data.content ?? '');
            content = content ? `${content}\n${text}` : text;
          }
          return {
            ...msg,
            content,
            events: events.length > MAX_EVENTS ? events.slice(-MAX_EVENTS) : events,
          };
        }),
      };
    }),

  setActiveStatus: (status) =>
    set((s) => ({
      messages: updateActiveAgent(s.messages, (msg) => ({ ...msg, status })),
      activeTaskNumericId: (status === 'completed' || status === 'failed') ? null : s.activeTaskNumericId,
    })),

  setActiveTaskStatus: (taskStatus) =>
    set((s) => ({
      messages: updateActiveAgent(s.messages, (msg) => ({ ...msg, taskStatus })),
    })),

  setActiveResult: (result) =>
    set((s) => ({
      messages: updateActiveAgent(s.messages, (msg) => ({ ...msg, result })),
    })),

  reset: () => {
    eventCounter = 0;
    messageCounter = 0;
    set({
      messages: [],
      activeTaskNumericId: null,
      threadTaskNumericId: null,
      threadTaskId: null,
      threadAgentRole: null,
    });
  },
}));

// Selectors
export function isThreadActive(messages: ThreadMessage[]): boolean {
  return messages.length > 0;
}

export function isAgentWorking(messages: ThreadMessage[]): boolean {
  const agent = getActiveAgent(messages);
  return agent?.status === 'starting' || agent?.status === 'streaming';
}
