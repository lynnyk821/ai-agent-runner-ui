import type { AgentRole, TaskStatus } from '../../../types/index.ts';

const statusOptions: ('all' | TaskStatus)[] = ['all', 'PASSED', 'FAILED', 'WARNINGS', 'INVESTIGATED', 'ERROR', 'IN_PROGRESS', 'PENDING'];
const roleOptions: ('all' | AgentRole)[] = ['all', 'QA', 'DEV', 'CODE_REVIEW', 'PM', 'GENERAL'];

function FilterGroup<T extends string>({ options, value, onChange }: {
  options: T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex items-center gap-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-1">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={`text-[11px] font-medium px-2 py-1.5 rounded-lg transition-colors ${
            value === opt
              ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
              : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
          }`}
        >
          {opt === 'all' ? 'All' : opt}
        </button>
      ))}
    </div>
  );
}

export function TaskFilters({ statusFilter, roleFilter, count, onStatusChange, onRoleChange }: {
  statusFilter: 'all' | TaskStatus;
  roleFilter: 'all' | AgentRole;
  count: number;
  onStatusChange: (value: 'all' | TaskStatus) => void;
  onRoleChange: (value: 'all' | AgentRole) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-5">
      <FilterGroup options={statusOptions} value={statusFilter} onChange={onStatusChange} />
      <FilterGroup options={roleOptions} value={roleFilter} onChange={onRoleChange} />
      <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">{count} tasks</span>
    </div>
  );
}
