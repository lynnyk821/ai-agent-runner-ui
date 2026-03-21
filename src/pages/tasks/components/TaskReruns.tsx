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
        {reruns.map((rerun) => {
          const isActive = ['PENDING', 'IN_PROGRESS'].includes(rerun.status);

          return (
            <Link
              key={rerun.id}
              to={`/tasks/${rerun.id}`}
              className={`flex items-center justify-between gap-4 rounded-lg border p-3 transition-colors ${
                isActive
                  ? 'border-blue-200 dark:border-blue-800/50 bg-blue-50/50 dark:bg-blue-900/10 hover:border-blue-300 dark:hover:border-blue-700'
                  : rerun.approved
                    ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/30 dark:bg-emerald-900/5 hover:border-emerald-300 dark:hover:border-emerald-700'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/50 hover:border-amber-300 dark:hover:border-amber-700/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-medium text-gray-700 dark:text-gray-200">{rerun.id}</span>
                <StatusBadge status={rerun.status} />
                {rerun.approved && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/25 text-emerald-600 dark:text-emerald-400">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    Approved
                  </span>
                )}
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
          );
        })}
      </div>
    </div>
  );
}
