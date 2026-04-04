import { useEffect, useRef } from 'react';
import { useStreamStore } from '../stores/streamStore.ts';
import { useNotificationStore } from '../stores/notificationStore.ts';
import type { TaskStatus } from '../types/index.ts';

const TERMINAL_STATUSES: TaskStatus[] = ['PASSED', 'FAILED', 'WARNINGS', 'INVESTIGATED', 'ERROR', 'TIMEOUT'];

export function useTaskStream(taskNumericId: number | null): void {
  const addEvent = useStreamStore((s) => s.addEvent);
  const setActiveStatus = useStreamStore((s) => s.setActiveStatus);
  const setActiveTaskStatus = useStreamStore((s) => s.setActiveTaskStatus);
  const setActiveResult = useStreamStore((s) => s.setActiveResult);
  const completedRef = useRef(false);

  useEffect(() => {
    if (taskNumericId === null) return;

    completedRef.current = false;
    const es = new EventSource(`/api/agents/tasks/${taskNumericId}/stream`);

    es.addEventListener('status', (e) => {
      try {
        const data = JSON.parse(e.data) as { status: TaskStatus };
        addEvent({ type: 'status', data });
        setActiveTaskStatus(data.status);

        if (data.status === 'IN_PROGRESS') {
          setActiveStatus('streaming');
        }

        if (TERMINAL_STATUSES.includes(data.status)) {
          completedRef.current = true;
          setActiveStatus(data.status === 'ERROR' || data.status === 'TIMEOUT' ? 'failed' : 'completed');
          es.close();
        }
      } catch { /* ignore malformed */ }
    });

    es.addEventListener('tool', (e) => {
      try {
        addEvent({ type: 'tool', data: JSON.parse(e.data) });
      } catch { /* ignore */ }
    });

    es.addEventListener('text', (e) => {
      try {
        addEvent({ type: 'text', data: JSON.parse(e.data) });
      } catch { /* ignore */ }
    });

    es.addEventListener('tool_error', (e) => {
      try {
        addEvent({ type: 'tool_error', data: JSON.parse(e.data) });
      } catch { /* ignore */ }
    });

    es.addEventListener('result', (e) => {
      try {
        const data = JSON.parse(e.data);
        addEvent({ type: 'result', data });
        setActiveResult({
          cost: data.cost ?? null,
          inputTokens: data.inputTokens ?? null,
          outputTokens: data.outputTokens ?? null,
          duration: data.duration ?? null,
          turns: data.turns ?? null,
        });
      } catch { /* ignore */ }
    });

    es.onerror = () => {
      if (!completedRef.current) {
        const store = useStreamStore.getState();
        const active = store.messages.findLast((m) => m.role === 'agent');
        if (active && active.status !== 'completed' && active.status !== 'failed') {
          useNotificationStore.getState().add('error', 'Lost connection to task stream');
          setActiveStatus('failed');
        }
      }
      es.close();
    };

    return () => es.close();
  }, [taskNumericId, addEvent, setActiveStatus, setActiveTaskStatus, setActiveResult]);
}
