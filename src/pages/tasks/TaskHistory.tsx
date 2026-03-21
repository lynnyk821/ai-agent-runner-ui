import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '../../common/components/PageHeader.tsx';
import { useTaskList } from './hooks/useTasks.ts';
import { StatCard } from './components/StatCard.tsx';
import { TaskRow } from './components/TaskRow.tsx';
import { TaskFilters } from './components/TaskFilters.tsx';
import { BulkToolbar } from './components/BulkToolbar.tsx';
import { TaskListSkeleton, ErrorBanner } from './components/Skeletons.tsx';
import type { AgentRole, TaskStatus } from '../../types/index.ts';

export function TaskHistory() {
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | AgentRole>('all');
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const { data, isLoading, error, refetch } = useTaskList();

  const items = data?.items ?? [];

  const filtered = useMemo(() => {
    let result = items;
    if (statusFilter !== 'all') result = result.filter((t) => t.status === statusFilter);
    if (roleFilter !== 'all') result = result.filter((t) => t.type === roleFilter);
    return result;
  }, [items, statusFilter, roleFilter]);

  const toggleOne = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const exitDeleteMode = useCallback(() => {
    setDeleteMode(false);
    setSelectedIds(new Set());
  }, []);

  const stats = useMemo(() => {
    const passed = items.filter((t) => t.status === 'PASSED').length;
    const failed = items.filter((t) => ['FAILED', 'ERROR', 'TIMEOUT'].includes(t.status)).length;
    const totalCost = items.reduce((sum, t) => sum + (t.costUsd ?? 0), 0);
    const withDuration = items.filter((t) => t.durationSec != null);
    const avgDuration = withDuration.length
      ? Math.round(withDuration.reduce((sum, t) => sum + (t.durationSec ?? 0), 0) / withDuration.length)
      : 0;
    return { total: items.length, passed, failed, totalCost, avgDuration };
  }, [items]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <PageHeader title="Tasks" description="Agent execution log, reports, and results" />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        <StatCard label="Total Tasks" value={stats.total} />
        <StatCard label="Passed" value={stats.passed} color="text-emerald-600 dark:text-emerald-400" />
        <StatCard label="Failed" value={stats.failed} color="text-red-500 dark:text-red-400" />
        <StatCard label="Total Cost" value={`$${stats.totalCost.toFixed(2)}`} />
        <StatCard label="Avg Duration" value={`${stats.avgDuration}s`} />
      </div>

      <TaskFilters
        statusFilter={statusFilter}
        roleFilter={roleFilter}
        count={filtered.length}
        deleteMode={deleteMode}
        onStatusChange={setStatusFilter}
        onRoleChange={setRoleFilter}
        onToggleDeleteMode={() => deleteMode ? exitDeleteMode() : setDeleteMode(true)}
      />

      {deleteMode && (
        <BulkToolbar selectedIds={[...selectedIds]} onClear={exitDeleteMode} />
      )}

      {error && <ErrorBanner message={error instanceof Error ? error.message : 'Failed to load tasks'} onRetry={() => refetch()} />}
      {isLoading && <TaskListSkeleton />}
      {!isLoading && !error && filtered.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/20 p-8 text-center">
          <p className="text-sm text-gray-400 dark:text-gray-500">No tasks found</p>
        </div>
      )}
      {!isLoading && !error && filtered.length > 0 && (
        <div className="space-y-2">
          {filtered.map((task, i) => (
            <TaskRow
              key={task.id}
              task={task}
              index={i}
              deleteMode={deleteMode}
              selected={selectedIds.has(task.id)}
              onToggle={toggleOne}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}
