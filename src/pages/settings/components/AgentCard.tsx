import { useState } from 'react';
import { motion } from 'framer-motion';
import { RoleBadge } from '../../../common/components/RoleBadge.tsx';
import { Select, NumberInput } from '../../../common/components/FormFields.tsx';
import { useUpdateAgent } from '../hooks/useSettings.ts';
import type { AgentConfig } from '../types.ts';
import { AGENT_MODELS } from '../types.ts';
import type { AgentRole } from '../../../types/index.ts';

export function AgentCard({ role, config }: { role: AgentRole; config: AgentConfig }) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(config);
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  const updateMutation = useUpdateAgent();

  const update = <K extends keyof AgentConfig>(key: K, value: AgentConfig[K]) => {
    setLocal((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    updateMutation.mutate(
      { role, config: { model: local.model, timeoutMinutes: local.timeoutMinutes, maxBudgetUsd: local.maxBudgetUsd } },
      {
        onSuccess: () => { setEditing(false); setStatus('saved'); setTimeout(() => setStatus('idle'), 3000); },
        onError: () => { setStatus('error'); setTimeout(() => setStatus('idle'), 3000); },
      },
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden transition-colors ${!editing ? 'cursor-pointer hover:border-amber-500/40 dark:hover:border-amber-500/30' : ''}`}
      onClick={() => { if (!editing) setEditing(true); }}
    >
      {/* Header */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-1.5">
          <RoleBadge role={role} />
          {editing && (
            <div className="flex items-center gap-2">
              {status === 'saved' && <span className="text-[10px] text-emerald-500">Saved</span>}
              {status === 'error' && <span className="text-[10px] text-red-500">Error</span>}
              <button onClick={(e) => { e.stopPropagation(); setLocal(config); setEditing(false); }} className="text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">Cancel</button>
              <button onClick={(e) => { e.stopPropagation(); handleSave(); }} disabled={updateMutation.isPending} className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 px-3 py-1 rounded-lg transition-colors">
                {updateMutation.isPending ? '...' : 'Save'}
              </button>
            </div>
          )}
        </div>
        <span className="text-[11px] font-mono text-gray-400 dark:text-gray-500">{local.model}</span>
      </div>

      {/* Body */}
      <div className="px-4 pb-3 border-t border-gray-100 dark:border-gray-700">
        {editing ? (
          <div className="space-y-2.5 pt-3">
            <div>
              <label className="text-[11px] text-gray-400 dark:text-gray-500 block mb-1">Model</label>
              <Select value={local.model} onChange={(e) => update('model', e.target.value)} options={AGENT_MODELS} className="w-full" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-gray-400 dark:text-gray-500 block mb-1">Timeout (min)</label>
                <NumberInput value={local.timeoutMinutes} onChange={(e) => update('timeoutMinutes', parseInt(e.target.value) || 0)} min={1} max={120} className="w-full" narrow={false} />
              </div>
              <div>
                <label className="text-[11px] text-gray-400 dark:text-gray-500 block mb-1">Budget ($)</label>
                <NumberInput value={local.maxBudgetUsd} onChange={(e) => update('maxBudgetUsd', parseFloat(e.target.value) || 0)} min={0} step={0.5} className="w-full" narrow={false} />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2 pt-3">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400 dark:text-gray-500">Timeout</span>
              <span className="text-gray-700 dark:text-gray-200">{local.timeoutMinutes}m</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-400 dark:text-gray-500">Budget</span>
              <span className="text-gray-700 dark:text-gray-200">${local.maxBudgetUsd}</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
