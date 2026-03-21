export function TaskError({ message }: { message: string }) {
  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-red-500 dark:text-red-400 mb-3">Error</h2>
      <div className="rounded-xl border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10 p-4">
        <p className="text-sm font-mono text-red-600 dark:text-red-400">{message}</p>
      </div>
    </div>
  );
}
