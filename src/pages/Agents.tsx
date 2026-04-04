import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeader } from '../components/common/PageHeader.tsx';
import { RoleBadge } from '../components/common/RoleBadge.tsx';
import type { AgentRole } from '../types/index.ts';

interface AgentConfig {
  maxConcurrent: number;
  model: string;
  timeoutMinutes: number;
  maxBudgetUsd: number;
  allowedTools: string;
  instructionsFile: string;
  maxDiffSize: number;
  maxAnalyzedCommits: number;
  appUrl: string;
  baseBranch: string;
  testUsername: string;
  testPassword: string;
  repos: { name: string; path: string; branch: string }[];
}

interface BackendConfig {
  agents: Record<string, AgentConfig>;
  global: { classifierModel: string; maxConcurrentAgents: number };
}

const ROLES: AgentRole[] = ['QA', 'DEV', 'CODE_REVIEW', 'PM', 'BASE_AGENT'];

function Field({ label, value, onChange, mono = true, type = 'text' }: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  mono?: boolean;
  type?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2 gap-3">
      <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{label}</span>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        className={`text-xs px-2.5 py-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-amber-500 text-right flex-1 max-w-[220px] ${mono ? 'font-mono' : ''}`}
      />
    </div>
  );
}

function AgentCard({ role, config, onSave }: {
  role: AgentRole;
  config: AgentConfig;
  onSave: (updated: Partial<AgentConfig>) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(config);
  const [instructions, setInstructions] = useState<string | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  const update = <K extends keyof AgentConfig>(key: K, value: AgentConfig[K]) => {
    setLocal((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await onSave({
      model: local.model,
      timeoutMinutes: local.timeoutMinutes,
      maxBudgetUsd: local.maxBudgetUsd,
      allowedTools: local.allowedTools,
      maxConcurrent: local.maxConcurrent,
      maxDiffSize: local.maxDiffSize,
      maxAnalyzedCommits: local.maxAnalyzedCommits,
      appUrl: local.appUrl,
      baseBranch: local.baseBranch,
    });
    setSaving(false);
    setStatus(ok ? 'saved' : 'error');
    if (ok) setEditing(false);
    setTimeout(() => setStatus('idle'), 3000);
  };

  const loadInstructions = async () => {
    if (instructions !== null) {
      setShowInstructions(!showInstructions);
      return;
    }
    try {
      const res = await fetch(`/api/config/agents/${role}/instructions`);
      const data = await res.json();
      setInstructions(data.content ?? '');
      setShowInstructions(true);
    } catch {
      setInstructions('Failed to load instructions');
      setShowInstructions(true);
    }
  };

  const saveInstructions = async () => {
    if (instructions === null) return;
    setSaving(true);
    try {
      await fetch(`/api/config/agents/${role}/instructions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: instructions }),
      });
      setStatus('saved');
    } catch {
      setStatus('error');
    }
    setSaving(false);
    setTimeout(() => setStatus('idle'), 3000);
  };

  const tools = (local.allowedTools ?? '').split(',').filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <RoleBadge role={role} />
          <span className="text-xs font-mono text-gray-400 dark:text-gray-500">{local.model}</span>
        </div>
        <div className="flex items-center gap-2">
          {status === 'saved' && <span className="text-[10px] text-emerald-500">Saved</span>}
          {status === 'error' && <span className="text-[10px] text-red-500">Error</span>}
          {editing ? (
            <>
              <button onClick={() => { setLocal(config); setEditing(false); }} className="text-[10px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 px-3 py-1 rounded-lg transition-colors">
                {saving ? '...' : 'Save'}
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="text-xs text-amber-600 dark:text-amber-400 hover:underline">Edit</button>
          )}
        </div>
      </div>

      {/* Config fields */}
      <div className="px-5 pb-4 space-y-0 border-t border-gray-100 dark:border-gray-700">
        {editing ? (
          <>
            <Field label="Model" value={local.model} onChange={(v) => update('model', v)} />
            <Field label="Timeout (min)" value={local.timeoutMinutes} onChange={(v) => update('timeoutMinutes', parseInt(v) || 0)} type="number" />
            <Field label="Max Budget ($)" value={local.maxBudgetUsd} onChange={(v) => update('maxBudgetUsd', parseFloat(v) || 0)} type="number" />
            <Field label="Max Concurrent" value={local.maxConcurrent} onChange={(v) => update('maxConcurrent', parseInt(v) || 1)} type="number" />
            <Field label="Allowed Tools" value={local.allowedTools} onChange={(v) => update('allowedTools', v)} />
            <Field label="Base Branch" value={local.baseBranch} onChange={(v) => update('baseBranch', v)} />
            <Field label="Max Diff Size" value={local.maxDiffSize} onChange={(v) => update('maxDiffSize', parseInt(v) || 0)} type="number" />
            <Field label="Max Commits" value={local.maxAnalyzedCommits} onChange={(v) => update('maxAnalyzedCommits', parseInt(v) || 0)} type="number" />
            {local.appUrl !== undefined && <Field label="App URL" value={local.appUrl ?? ''} onChange={(v) => update('appUrl', v)} />}
          </>
        ) : (
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 pt-3">
            <div className="flex justify-between text-xs">
              <span className="text-gray-400 dark:text-gray-500">Timeout</span>
              <span className="text-gray-700 dark:text-gray-200">{local.timeoutMinutes}m</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-400 dark:text-gray-500">Budget</span>
              <span className="text-gray-700 dark:text-gray-200">${local.maxBudgetUsd}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-400 dark:text-gray-500">Concurrent</span>
              <span className="text-gray-700 dark:text-gray-200">{local.maxConcurrent}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-400 dark:text-gray-500">Branch</span>
              <span className="text-gray-700 dark:text-gray-200 font-mono">{local.baseBranch}</span>
            </div>
          </div>
        )}

        {/* Tools */}
        {!editing && tools.length > 0 && (
          <div className="pt-3">
            <div className="flex flex-wrap gap-1">
              {tools.map((t) => (
                <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                  {t.trim()}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Repos */}
        {local.repos && local.repos.length > 0 && !editing && (
          <div className="pt-3">
            <span className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-500 font-medium">Repos</span>
            <div className="mt-1 space-y-1">
              {local.repos.map((r) => (
                <div key={r.name} className="flex items-center gap-2 text-[11px] font-mono text-gray-500 dark:text-gray-400">
                  <span className="text-gray-700 dark:text-gray-200">{r.name}</span>
                  <span className="text-gray-300 dark:text-gray-600">→</span>
                  <span className="truncate">{r.branch ?? local.baseBranch}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Instructions toggle */}
      <div className="border-t border-gray-100 dark:border-gray-700">
        <button
          onClick={loadInstructions}
          className="w-full flex items-center justify-between px-5 py-2.5 text-xs text-gray-400 dark:text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            Instructions ({local.instructionsFile ?? 'none'})
          </span>
          <motion.svg
            className="w-3.5 h-3.5"
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
            animate={{ rotate: showInstructions ? 90 : 0 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </motion.svg>
        </button>

        <AnimatePresence>
          {showInstructions && instructions !== null && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-5 pb-4">
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="w-full text-xs font-mono text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 rounded-lg p-3 resize-y focus:outline-none focus:border-amber-500 scrollbar-none"
                  rows={12}
                />
                <div className="flex justify-end mt-2">
                  <button
                    onClick={saveInstructions}
                    disabled={saving}
                    className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Save Instructions
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function Agents() {
  const [agentConfigs, setAgentConfigs] = useState<Record<string, AgentConfig>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((data: BackendConfig) => {
        setAgentConfigs(data.agents ?? {});
      })
      .catch(() => {
        // Fallback mock
        setAgentConfigs({});
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (role: AgentRole, updated: Partial<AgentConfig>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/config/agents/${role}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        setAgentConfigs((prev) => ({
          ...prev,
          [role]: { ...prev[role], ...updated },
        }));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <PageHeader
        title="Agents"
        description="Configure AI agent parameters, tools, and instructions"
      />

      {loading ? (
        <div className="text-sm text-gray-400 dark:text-gray-500">Loading agent config...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {ROLES.map((role) => {
            const config = agentConfigs[role];
            if (!config) return null;
            return (
              <AgentCard
                key={role}
                role={role}
                config={config}
                onSave={(updated) => handleSave(role, updated)}
              />
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
