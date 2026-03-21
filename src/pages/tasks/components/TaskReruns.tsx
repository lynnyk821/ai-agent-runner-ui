import { Link } from 'react-router';
import { StatusBadge } from '../../../common/components/StatusBadge.tsx';
import type { TaskRerun } from '../types.ts';

export function TaskReruns({ reruns }: { reruns?: TaskRerun[] }) {
  if (!reruns?.length) return null;

  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
        Reruns ({reruns.length})
      </h2>
      <div className="space-y-2">
        {reruns.map((rerun) => (
          <Link
            key={rerun.id}
            to={`/tasks/${rerun.id}`}
            className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 p-3 hover:border-amber-300 dark:hover:border-amber-700/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-medium text-gray-700 dark:text-gray-200">{rerun.id}</span>
              <StatusBadge status={rerun.status} />
            </div>
            <div className="flex items-center gap-4 text-[11px] text-gray-400 dark:text-gray-500">
              {rerun.durationSec != null && <span>{rerun.durationSec}s</span>}
              {rerun.costUsd != null && <span>${rerun.costUsd.toFixed(2)}</span>}
              <span>{new Date(rerun.createdAt).toLocaleString()}</span>
              <svg className="w-3.5 h-3.5 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
