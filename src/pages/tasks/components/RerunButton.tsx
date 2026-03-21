import { useRerunTask } from '../hooks/useTasks.ts';
import type { AgentRole, TaskStatus } from '../../../types/index.ts';
import type { TaskRerun } from '../types.ts';

const activeStatuses: TaskStatus[] = ['IN_PROGRESS', 'PENDING'];

export function RerunButton({ type, description, parentTaskId, status, reruns, hasActiveSibling }: {
  type: AgentRole;
  description: string;
  parentTaskId: string;
  status: TaskStatus;
  reruns?: TaskRerun[];
  hasActiveSibling?: boolean;
}) {
  const { mutate, isPending } = useRerunTask(parentTaskId);
  const isActive = activeStatuses.includes(status);
  const hasActiveRerun = reruns?.some((r) => activeStatuses.includes(r.status)) ?? false;
  const disabled = isPending || isActive || hasActiveRerun || !!hasActiveSibling;

  return (
    <button
      onClick={() => mutate({ type, description })}
      disabled={disabled}
      className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${
        disabled
          ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
          : 'bg-amber-600 hover:bg-amber-500 text-white'
      }`}
    >
      {isPending ? (
        <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" />
        </svg>
      )}
      {isPending ? 'Running...' : 'Rerun'}
    </button>
  );
}
