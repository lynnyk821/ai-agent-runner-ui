import { useState } from 'react';
import { motion } from 'framer-motion';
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
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState('');
  const { mutate, isPending } = useRerunTask(parentTaskId);

  const isActive = activeStatuses.includes(status);
  const hasActiveRerun = reruns?.some((r) => activeStatuses.includes(r.status)) ?? false;
  const disabled = isPending || isActive || hasActiveRerun || !!hasActiveSibling;

  const handleRerun = () => {
    mutate(
      { type, description, additionalContext: context.trim() || undefined },
      { onSuccess: () => { setOpen(false); setContext(''); } },
    );
  };

  return (
    <div className="relative flex-shrink-0">
      <button
        onClick={() => !disabled && setOpen(!open)}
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

      {open && !disabled && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute right-0 top-full mt-2 w-80 z-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg p-3"
        >
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-2">
            Additional context for the agent (optional)
          </p>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. Check if fix was deployed, focus on mobile flow..."
            rows={3}
            className="w-full text-xs px-2.5 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-amber-500 resize-none"
          />
          <div className="flex items-center justify-end gap-2 mt-2">
            <button
              onClick={() => { setOpen(false); setContext(''); }}
              className="text-[11px] text-gray-400 hover:text-gray-300 transition-colors px-2 py-1"
            >
              Cancel
            </button>
            <button
              onClick={handleRerun}
              disabled={isPending}
              className="text-[11px] font-medium px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white transition-all"
            >
              {context.trim() ? 'Rerun with context' : 'Rerun'}
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
