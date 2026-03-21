import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Card } from '../../common/components/Card.tsx';
import { StatusBadge } from '../../common/components/StatusBadge.tsx';
import { RoleBadge } from '../../common/components/RoleBadge.tsx';
import { useTaskDetail, useApproveTask, useDeleteTask } from './hooks/useTasks.ts';
import { TaskResponse } from './components/TaskResponse.tsx';
import { TaskError } from './components/TaskError.tsx';
import { RerunButton } from './components/RerunButton.tsx';
import { TaskReruns } from './components/TaskReruns.tsx';
import { ConfirmDialog } from './components/ConfirmDialog.tsx';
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
  const navigate = useNavigate();
  const { data: task, isLoading, error, refetch } = useTaskDetail(taskId);
  const { mutate: approve, isPending: isApproving } = useApproveTask(taskId, task?.parentTaskId);
  const { mutate: deleteTaskMut, isPending: isDeleting } = useDeleteTask();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => { setShowDeleteConfirm(false); }, [taskId]);

  const parentId = task?.parentTaskId;
  const isActive = task ? ['IN_PROGRESS', 'PENDING'].includes(task.status) : true;

  const backLink = (
    <div className="flex items-center gap-3 mb-4">
      {parentId && (
        <Link
          to={`/tasks/${parentId}`}
          className="inline-flex items-center gap-1.5 text-sm text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          {parentId}
        </Link>
      )}
      <Link
        to="/tasks"
        className="inline-flex items-center gap-1.5 text-sm text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
      >
        {!parentId && (
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        )}
        {parentId ? '/ All tasks' : 'Back to tasks'}
      </Link>
    </div>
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
              <span className="text-xs text-gray-600 dark:text-gray-300">
                {src.icon} {src.label}
                {task.sourceId && <span className="font-mono"> #{task.sourceId}</span>}
              </span>
              {task.storyType && (
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                  task.storyType === 'bug'
                    ? 'bg-red-100 dark:bg-red-900/25 text-red-600 dark:text-red-400'
                    : task.storyType === 'feature'
                      ? 'bg-blue-100 dark:bg-blue-900/25 text-blue-600 dark:text-blue-400'
                      : 'bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400'
                }`}>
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
          <div className="flex items-center gap-2 flex-shrink-0">
            <RerunButton type={task.type} description={task.description} parentTaskId={task.id} status={task.status} reruns={task.reruns} hasActiveSibling={task.hasActiveRerun} />
            <button
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isActive}
              className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-700 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
              Delete
            </button>
          </div>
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
        <TaskResponse
          response={task.response}
          source={task.source}
          sourceId={task.sourceId}
          onApprove={() => approve(task.id)}
          isApproving={isApproving}
          approved={task.approved}
        />
      )}

      {task.errorMessage && <TaskError message={task.errorMessage} />}

      {showDeleteConfirm && (
        <ConfirmDialog
          title={`Delete ${task.id}?`}
          message={task.reruns?.length
            ? `This will also remove ${task.reruns.length} rerun${task.reruns.length > 1 ? 's' : ''} and all results.`
            : 'This will remove the task and all results. This action cannot be undone.'
          }
          onConfirm={() => deleteTaskMut(task.id, {
            onSuccess: () => { setShowDeleteConfirm(false); navigate(parentId ? `/tasks/${parentId}` : '/tasks'); },
          })}
          onCancel={() => setShowDeleteConfirm(false)}
          isPending={isDeleting}
        />
      )}
    </motion.div>
  );
}
