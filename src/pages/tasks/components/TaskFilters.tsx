import type { AgentRole, TaskStatus } from '../../../types/index.ts';

const statusOptions: ('all' | TaskStatus)[] = ['all', 'PASSED', 'FAILED', 'WARNINGS', 'INVESTIGATED', 'ERROR', 'IN_PROGRESS', 'PENDING'];
const roleOptions: ('all' | AgentRole)[] = ['all', 'QA', 'DEV', 'CODE_REVIEW', 'PM', 'BASE_AGENT'];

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

export function TaskFilters({ statusFilter, roleFilter, count, deleteMode, onStatusChange, onRoleChange, onToggleDeleteMode }: {
  statusFilter: 'all' | TaskStatus;
  roleFilter: 'all' | AgentRole;
  count: number;
  deleteMode?: boolean;
  onStatusChange: (value: 'all' | TaskStatus) => void;
  onRoleChange: (value: 'all' | AgentRole) => void;
  onToggleDeleteMode?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-5">
      <FilterGroup options={statusOptions} value={statusFilter} onChange={onStatusChange} />
      <FilterGroup options={roleOptions} value={roleFilter} onChange={onRoleChange} />
      <div className="flex items-center gap-3 ml-auto">
        {onToggleDeleteMode && count > 0 && (
          <button
            onClick={onToggleDeleteMode}
            className={`flex items-center gap-1.5 text-xs font-medium px-4 py-2 rounded-xl border transition-colors ${
              deleteMode
                ? 'border-amber-400 dark:border-amber-600 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                : 'border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-amber-400 dark:hover:border-amber-600 hover:text-amber-600 dark:hover:text-amber-400'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            {deleteMode ? 'Done' : 'Select'}
          </button>
        )}
        <span className="text-xs text-gray-400 dark:text-gray-500">{count} tasks</span>
      </div>
    </div>
  );
}
