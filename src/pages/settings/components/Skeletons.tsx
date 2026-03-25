export function SettingsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Header */}
      <div>
        <div className="h-7 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-4 w-56 bg-gray-200 dark:bg-gray-700 rounded mt-2" />
      </div>

      {/* Providers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((i) => (
          <div key={i} className="h-48 rounded-2xl bg-gray-200 dark:bg-gray-700" />
        ))}
      </div>

      {/* Repos */}
      <div className="h-40 rounded-2xl bg-gray-200 dark:bg-gray-700" />

      {/* Integrations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-52 rounded-2xl bg-gray-200 dark:bg-gray-700" />
        ))}
      </div>

      {/* Global */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="h-40 rounded-2xl bg-gray-200 dark:bg-gray-700" />
        <div className="h-40 rounded-2xl bg-gray-200 dark:bg-gray-700" />
      </div>

      {/* Agents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-36 rounded-2xl bg-gray-200 dark:bg-gray-700" />
        ))}
      </div>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-xl border border-red-200 dark:border-red-800/40 bg-red-50 dark:bg-red-900/10 p-6 text-center">
      <p className="text-sm text-red-600 dark:text-red-400">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
        >
          Try again
        </button>
      )}
    </div>
  );
}
