export function TaskListSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 animate-pulse">
          <div className="flex gap-2 mb-2">
            <div className="h-5 w-12 rounded bg-gray-200 dark:bg-gray-700" />
            <div className="h-5 w-16 rounded bg-gray-200 dark:bg-gray-700" />
          </div>
          <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700 mb-2" />
          <div className="h-3 w-1/3 rounded bg-gray-100 dark:bg-gray-700/50" />
        </div>
      ))}
    </div>
  );
}

export function TaskDetailSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5">
        <div className="flex gap-2 mb-3">
          <div className="h-6 w-20 rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-6 w-14 rounded bg-gray-200 dark:bg-gray-700" />
          <div className="h-6 w-16 rounded bg-gray-200 dark:bg-gray-700" />
        </div>
        <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700 mb-4" />
        <div className="border-t border-gray-100 dark:border-gray-700 pt-3 flex gap-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i}>
              <div className="h-3 w-12 rounded bg-gray-100 dark:bg-gray-700/50 mb-1" />
              <div className="h-4 w-16 rounded bg-gray-200 dark:bg-gray-700" />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5">
        <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700 mb-2" />
        <div className="h-4 w-5/6 rounded bg-gray-200 dark:bg-gray-700 mb-2" />
        <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10 p-4 flex items-center justify-between">
      <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
      <button
        onClick={onRetry}
        className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors"
      >
        Retry
      </button>
    </div>
  );
}
