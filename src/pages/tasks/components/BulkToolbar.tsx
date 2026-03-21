import { useState } from 'react';
import { useBulkDeleteTasks } from '../hooks/useTasks.ts';
import { ConfirmDialog } from './ConfirmDialog.tsx';

export function BulkToolbar({ selectedIds, onClear }: {
  selectedIds: string[];
  onClear: () => void;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const { mutate, isPending } = useBulkDeleteTasks();

  if (selectedIds.length === 0) return null;

  return (
    <>
      <div className="flex items-center gap-3 mb-3 px-3 py-2 rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10">
        <span className="text-xs font-medium text-gray-700 dark:text-gray-200">
          {selectedIds.length} selected
        </span>
        <button
          onClick={() => setShowConfirm(true)}
          className="text-xs font-medium px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white transition-colors"
        >
          Delete
        </button>
        <button
          onClick={onClear}
          className="text-xs text-gray-400 dark:text-gray-500 hover:text-gray-300 transition-colors"
        >
          Cancel
        </button>
      </div>

      {showConfirm && (
        <ConfirmDialog
          title={`Delete ${selectedIds.length} task${selectedIds.length > 1 ? 's' : ''}?`}
          message="This will also remove all reruns and results. This action cannot be undone."
          onConfirm={() => mutate(selectedIds, {
            onSuccess: () => { setShowConfirm(false); onClear(); },
          })}
          onCancel={() => setShowConfirm(false)}
          isPending={isPending}
        />
      )}
    </>
  );
}
