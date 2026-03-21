export function StatCard({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3.5">
      <p className="text-[11px] text-gray-400 dark:text-gray-500 mb-1">{label}</p>
      <p className={`text-xl font-semibold ${color ?? 'text-gray-800 dark:text-gray-100'}`}>{value}</p>
    </div>
  );
}
