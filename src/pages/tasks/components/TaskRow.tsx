import { Link } from 'react-router';
import { motion } from 'framer-motion';
import { StatusBadge } from '../../../common/components/StatusBadge.tsx';
import { RoleBadge } from '../../../common/components/RoleBadge.tsx';
import type { TaskListItem, TaskSource } from '../types.ts';

const sourceMeta: Record<TaskSource, { label: string; icon: string; style: string }> = {
  shortcut: { label: 'Shortcut', icon: '📋', style: 'text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20' },
  slack:    { label: 'Slack',    icon: '#',  style: 'text-pink-500 dark:text-pink-400 bg-pink-50 dark:bg-pink-900/20' },
  manual:   { label: 'Manual',   icon: '>',  style: 'text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700' },
};

const activeStatuses = ['IN_PROGRESS', 'PENDING'];

function TaskCardContent({ task }: { task: TaskListItem }) {
  const src = sourceMeta[task.source];

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <RoleBadge role={task.type} />
          <StatusBadge status={task.status} />
          <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded ${src.style}`}>
            {src.icon} {src.label}
          </span>
          {task.sourceId && (
            <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500">
              #{task.sourceId}
            </span>
          )}
          {task.rerunCount > 0 && (
            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-900/20 text-cyan-600 dark:text-cyan-400">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" />
              </svg>
              {task.rerunCount} rerun{task.rerunCount > 1 ? 's' : ''}
            </span>
          )}
        </div>

        <p className="text-sm text-gray-700 dark:text-gray-200 mb-1.5 line-clamp-1">
          {task.description}
        </p>

        <div className="flex items-center gap-4 text-[11px] text-gray-400 dark:text-gray-500">
          <span className="font-mono">{task.id}</span>
          {task.durationSec != null && <span>{task.durationSec}s</span>}
          {task.costUsd != null && <span>${task.costUsd.toFixed(2)}</span>}
        </div>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <span className="text-[11px] text-gray-400 dark:text-gray-500 whitespace-nowrap">
          {new Date(task.createdAt).toLocaleString()}
        </span>
        <svg className="w-4 h-4 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </div>
    </div>
  );
}

export function TaskRow({ task, index, deleteMode, selected, onToggle }: {
  task: TaskListItem;
  index: number;
  deleteMode?: boolean;
  selected?: boolean;
  onToggle?: (id: string) => void;
}) {
  const isActive = activeStatuses.includes(task.status);

  const cardClass = `block rounded-xl border shadow-sm transition-all p-4 ${
    selected
      ? 'border-red-400 dark:border-red-600 bg-red-50/50 dark:bg-red-900/10'
      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-amber-300 dark:hover:border-amber-700/50 hover:shadow-md'
  }`;

  if (deleteMode) {
    const canSelect = !isActive;

    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: index * 0.03 }}
      >
        <button
          onClick={() => canSelect && onToggle?.(task.id)}
          disabled={!canSelect}
          className={`w-full text-left ${cardClass} ${!canSelect ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
        >
          <TaskCardContent task={task} />
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
    >
      <Link to={`/tasks/${task.id}`} className={cardClass}>
        <TaskCardContent task={task} />
      </Link>
    </motion.div>
  );
}
