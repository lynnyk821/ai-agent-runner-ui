import { useParams, Link } from 'react-router';
import { motion } from 'framer-motion';
import { Card } from '../../common/components/Card.tsx';
import { StatusBadge } from '../../common/components/StatusBadge.tsx';
import { RoleBadge } from '../../common/components/RoleBadge.tsx';
import { useTaskDetail } from './hooks/useTasks.ts';
import { TaskResponse } from './components/TaskResponse.tsx';
import { TaskError } from './components/TaskError.tsx';
import { RerunButton } from './components/RerunButton.tsx';
import { TaskReruns } from './components/TaskReruns.tsx';
import { TaskDetailSkeleton, ErrorBanner } from './components/Skeletons.tsx';
import type { TaskSource } from './types.ts';

const sourceMeta: Record<TaskSource, { label: string; icon: string }> = {
  shortcut: { label: 'Shortcut', icon: '📋' },
  slack:    { label: 'Slack',    icon: '#' },
  manual:   { label: 'Manual',   icon: '>' },
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-gray-400 dark:text-gray-500">{label}</span>
      <p className="font-mono font-medium text-gray-700 dark:text-gray-200">{value}</p>
    </div>
  );
}

export function TaskDetail() {
  const { taskId } = useParams<{ taskId: string }>();
  const { data: task, isLoading, error, refetch } = useTaskDetail(taskId);

  const backLink = (
    <Link
      to="/tasks"
      className="inline-flex items-center gap-1.5 text-sm text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 mb-4 transition-colors"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
      </svg>
      Back to tasks
    </Link>
  );

  if (isLoading) {
    return <div>{backLink}<TaskDetailSkeleton /></div>;
  }

  if (error || !task) {
    return (
      <div>
        {backLink}
        <ErrorBanner
          message={error instanceof Error ? error.message : 'Task not found'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const src = sourceMeta[task.source];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {backLink}

      <Card>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-lg font-mono font-bold text-gray-800 dark:text-gray-100">{task.id}</span>
              <RoleBadge role={task.type} />
              <StatusBadge status={task.status} />
              <span className="text-xs text-gray-400 dark:text-gray-500">
                {src.icon} {src.label}
                {task.sourceId && ` #${task.sourceId}`}
              </span>
              {task.storyType && (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400">
                  {task.storyType}
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">{task.description}</p>
            {task.externalLinks?.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap mt-2">
                {task.externalLinks.map((url) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-1 rounded-lg bg-gray-100 dark:bg-gray-700/50 text-blue-500 dark:text-blue-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors truncate max-w-sm"
                  >
                    <svg className="w-3 h-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                    </svg>
                    <span className="truncate">{url}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
          <RerunButton type={task.type} description={task.description} parentTaskId={task.id} status={task.status} reruns={task.reruns} hasActiveSibling={task.hasActiveRerun} />
        </div>

        <div className="flex items-center gap-6 text-xs border-t border-gray-100 dark:border-gray-700 pt-3 flex-wrap">
          {task.durationSec != null && <Stat label="Duration" value={`${task.durationSec}s`} />}
          {task.costUsd != null && <Stat label="Cost" value={`$${task.costUsd.toFixed(2)}`} />}
          {task.inputTokens != null && task.outputTokens != null && (
            <Stat label="Tokens" value={`${(task.inputTokens / 1000).toFixed(1)}k in / ${(task.outputTokens / 1000).toFixed(1)}k out`} />
          )}
          {task.model && <Stat label="Model" value={task.model} />}
          <Stat label="Started" value={new Date(task.createdAt).toLocaleString()} />
          {task.completedAt && <Stat label="Completed" value={new Date(task.completedAt).toLocaleString()} />}
        </div>
      </Card>

      <TaskReruns reruns={task.reruns} />

      {task.response && (
        <TaskResponse response={task.response} source={task.source} sourceId={task.sourceId} />
      )}

      {task.errorMessage && <TaskError message={task.errorMessage} />}
    </motion.div>
  );
}
