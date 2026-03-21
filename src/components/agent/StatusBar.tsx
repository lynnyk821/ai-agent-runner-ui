import { reports } from '../../data/reports.ts';

function StatItem({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6">
      <span className={`text-xl font-semibold ${accent ?? 'text-gray-900'}`}>{value}</span>
      <span className="text-xs text-gray-400">{label}</span>
    </div>
  );
}

export function StatusBar() {
  const active = reports.filter((r) => r.status === 'IN_PROGRESS').length;
  const passed = reports.filter((r) => r.status === 'PASSED').length;
  const failed = reports.filter((r) => r.status === 'FAILED').length;
  const total = reports.length;
  const lastTask = reports[0];

  return (
    <div className="flex items-center bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/60 shadow-sm px-4 py-4 gap-2">
      <StatItem label="Active" value={String(active)} accent="text-amber-600" />

      <div className="w-px h-8 bg-gray-200" />

      <StatItem label="Passed" value={String(passed)} accent="text-emerald-600" />

      <div className="w-px h-8 bg-gray-200" />

      <StatItem label="Failed" value={String(failed)} accent="text-red-500" />

      <div className="w-px h-8 bg-gray-200" />

      <StatItem label="Total tasks" value={String(total)} />

      <div className="w-px h-8 bg-gray-200" />

      <div className="flex flex-col items-center gap-1 px-6">
        <span className="text-sm font-medium text-gray-700 truncate max-w-48">
          {lastTask?.description?.slice(0, 30) ?? 'No tasks yet'}
          {(lastTask?.description?.length ?? 0) > 30 ? '...' : ''}
        </span>
        <span className="text-xs text-gray-400">Last task</span>
      </div>
    </div>
  );
}
