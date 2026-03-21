import { useEffect, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeader } from '../components/common/PageHeader.tsx';
import { Card } from '../components/common/Card.tsx';
import { RoleBadge } from '../components/common/RoleBadge.tsx';
import { useUIStore } from '../stores/uiStore.ts';
import { useAgentStore, avatars } from '../stores/agentStore.ts';
import { integrations as integrationsMock } from '../data/integrations.ts';
import type { AgentRole } from '../types/index.ts';

// --- Types ---

interface GlobalConfig {
  classifierModel: string;
  maxConcurrentAgents: number;
}

interface IntegrationsConfig {
  slack: { enabled: boolean; configured: boolean; defaultAgentType: string };
  shortcut: { enabled: boolean; configured: boolean; defaultAgentType: string; stateAgentMapping: Record<string, string> };
}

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

// --- Small components ---

function Toggle({ enabled, onChange }: { enabled: boolean; onChange?: () => void }) {
  return (
    <div
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full cursor-pointer transition-colors ${
        enabled ? 'bg-amber-600' : 'bg-gray-200 dark:bg-gray-600'
      }`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform shadow-sm ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{children}</h2>;
}

const CLASSIFIER_MODELS = [
  { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5' },
  { value: 'claude-sonnet-4-6-20250514', label: 'Claude Sonnet 4.6' },
  { value: 'claude-opus-4-6-20250514', label: 'Claude Opus 4.6' },
];

const ROLES: AgentRole[] = ['QA', 'DEV', 'CODE_REVIEW', 'PM', 'GENERAL'];

// --- Integrations section ---

const statusColors = {
  connected: 'text-emerald-600 dark:text-emerald-400',
  disconnected: 'text-gray-400 dark:text-gray-500',
  error: 'text-red-500 dark:text-red-400',
} as const;

const dotColors = {
  connected: 'bg-emerald-500',
  disconnected: 'bg-gray-300 dark:bg-gray-600',
  error: 'bg-red-500',
} as const;

const typeIcons: Record<string, ReactNode> = {
  slack: (
    <svg className="w-7 h-7 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
    </svg>
  ),
  shortcut: (
    <svg className="w-7 h-7 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6.878V6a2.25 2.25 0 012.25-2.25h7.5A2.25 2.25 0 0118 6v.878m-12 0c.235-.083.487-.128.75-.128h10.5c.263 0 .515.045.75.128m-12 0A2.25 2.25 0 004.5 9v.878m13.5-3A2.25 2.25 0 0119.5 9v.878m0 0a2.246 2.246 0 00-.75-.128H5.25c-.263 0-.515.045-.75.128m15 0A2.25 2.25 0 0121 12v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6c0-.98.626-1.813 1.5-2.122" />
    </svg>
  ),
  sentry: (
    <svg className="w-7 h-7 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75c1.148 0 2.278.08 3.383.237 1.037.146 1.866.966 1.866 2.013 0 3.728-2.35 6.75-5.25 6.75S6.75 18.728 6.75 15c0-1.046.83-1.867 1.866-2.013A24.204 24.204 0 0112 12.75zm0 0c2.883 0 5.647.508 8.207 1.44a23.91 23.91 0 01-1.152-6.44c0-2.21.403-4.33 1.14-6.29A.75.75 0 0019.5 1H4.499a.75.75 0 00-.695.46 23.878 23.878 0 011.14 6.29 23.98 23.98 0 01-1.153 6.44A24.048 24.048 0 0112 12.75z" />
    </svg>
  ),
};

function IntegrationsSection({ backendIntegrations }: { backendIntegrations: IntegrationsConfig | null }) {
  // Merge backend live status with mock data for display
  const items = integrationsMock.map((m) => {
    if (backendIntegrations && m.type === 'slack') {
      return { ...m, enabled: backendIntegrations.slack.enabled, status: backendIntegrations.slack.configured ? 'connected' as const : 'disconnected' as const };
    }
    if (backendIntegrations && m.type === 'shortcut') {
      return { ...m, enabled: backendIntegrations.shortcut.enabled, status: backendIntegrations.shortcut.configured ? 'connected' as const : 'disconnected' as const };
    }
    return m;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((integration) => (
        <Card key={integration.name}>
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              {typeIcons[integration.type]}
              <div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white">{integration.name}</h3>
                <span className="text-[11px] text-gray-400 dark:text-gray-500 capitalize">{integration.type}</span>
              </div>
            </div>
            <Toggle enabled={integration.enabled} />
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Status</span>
              <span className={`flex items-center gap-1.5 ${statusColors[integration.status]}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${dotColors[integration.status]}`} />
                {integration.status}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">Last Sync</span>
              <span className="text-gray-600 dark:text-gray-300 text-xs">
                {integration.lastSync ? new Date(integration.lastSync).toLocaleString() : 'Never'}
              </span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

// --- Agents section ---

function AgentField({ label, value, onChange, mono = true, type = 'text' }: {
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

      <div className="px-5 pb-4 space-y-0 border-t border-gray-100 dark:border-gray-700">
        {editing ? (
          <>
            <AgentField label="Model" value={local.model} onChange={(v) => update('model', v)} />
            <AgentField label="Timeout (min)" value={local.timeoutMinutes} onChange={(v) => update('timeoutMinutes', parseInt(v) || 0)} type="number" />
            <AgentField label="Max Budget ($)" value={local.maxBudgetUsd} onChange={(v) => update('maxBudgetUsd', parseFloat(v) || 0)} type="number" />
            <AgentField label="Max Concurrent" value={local.maxConcurrent} onChange={(v) => update('maxConcurrent', parseInt(v) || 1)} type="number" />
            <AgentField label="Allowed Tools" value={local.allowedTools} onChange={(v) => update('allowedTools', v)} />
            <AgentField label="Base Branch" value={local.baseBranch} onChange={(v) => update('baseBranch', v)} />
            <AgentField label="Max Diff Size" value={local.maxDiffSize} onChange={(v) => update('maxDiffSize', parseInt(v) || 0)} type="number" />
            <AgentField label="Max Commits" value={local.maxAnalyzedCommits} onChange={(v) => update('maxAnalyzedCommits', parseInt(v) || 0)} type="number" />
            {local.appUrl !== undefined && <AgentField label="App URL" value={local.appUrl ?? ''} onChange={(v) => update('appUrl', v)} />}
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

// --- Main Settings ---

export function Settings() {
  const { theme, toggleTheme } = useUIStore();
  const { avatarId, avatar, setAvatar, setCustomAvatar } = useAgentStore();
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [global, setGlobal] = useState<GlobalConfig | null>(null);
  const [backendIntegrations, setBackendIntegrations] = useState<IntegrationsConfig | null>(null);
  const [agentConfigs, setAgentConfigs] = useState<Record<string, AgentConfig>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((data) => {
        setGlobal(data.global ?? { classifierModel: 'claude-haiku-4-5-20251001', maxConcurrentAgents: 3 });
        setBackendIntegrations(data.integrations ?? null);
        setAgentConfigs(data.agents ?? {});
      })
      .catch(() => {
        setGlobal({ classifierModel: 'claude-haiku-4-5-20251001', maxConcurrentAgents: 3 });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!global) return;
    setSaving(true);
    try {
      const res = await fetch('/api/config/global', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(global),
      });
      setStatus(res.ok ? 'saved' : 'error');
    } catch {
      setStatus('error');
    }
    setSaving(false);
    setTimeout(() => setStatus('idle'), 3000);
  };

  const handleAgentSave = async (role: AgentRole, updated: Partial<AgentConfig>): Promise<boolean> => {
    try {
      const res = await fetch(`/api/config/agents/${role}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        setAgentConfigs((prev) => ({ ...prev, [role]: { ...prev[role], ...updated } }));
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
      className="space-y-8"
    >
      <PageHeader title="Settings" description="Global platform configuration" />

      {loading || !global ? (
        <div className="text-sm text-gray-400">Loading...</div>
      ) : (
        <>
          {/* Runtime + UI row */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <SectionTitle>Runtime</SectionTitle>
                <div className="flex items-center gap-2">
                  {status === 'saved' && <span className="text-xs text-emerald-500">Saved</span>}
                  {status === 'error' && <span className="text-xs text-red-500">Error</span>}
                  <button onClick={handleSave} disabled={saving} className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 disabled:bg-gray-400 px-3 py-1.5 rounded-lg transition-colors">
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Classifier Model</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Model for memory matching and diff analysis</p>
                </div>
                <select
                  value={global.classifierModel}
                  onChange={(e) => setGlobal({ ...global, classifierModel: e.target.value })}
                  className="text-xs font-mono px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-amber-500 cursor-pointer"
                >
                  {CLASSIFIER_MODELS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between py-3 gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Max Concurrent Agents</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Global limit for parallel agent execution</p>
                </div>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={global.maxConcurrentAgents}
                  onChange={(e) => setGlobal({ ...global, maxConcurrentAgents: parseInt(e.target.value) || 1 })}
                  className="text-xs font-mono px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-amber-500 w-16 text-center"
                />
              </div>
            </Card>

            <Card>
              <SectionTitle>UI</SectionTitle>
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                <div>
                  <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Dark Mode</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Darcula-inspired theme</p>
                </div>
                <Toggle enabled={theme === 'dark'} onChange={toggleTheme} />
              </div>
              <div className="py-3">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Agent Avatar</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 mb-3">Character displayed on the home page</p>
                <div className="flex items-center gap-3">
                  {avatars.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => setAvatar(a.id)}
                      className={`relative w-14 h-14 rounded-xl border-2 p-1.5 transition-all ${
                        avatarId === a.id
                          ? 'border-amber-500 bg-amber-500/10'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <img src={a.src} alt={a.name} className="w-full h-full object-contain" />
                      <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 dark:text-gray-500">{a.name}</span>
                    </button>
                  ))}
                  <button
                    onClick={() => customUrlInput.trim() && setCustomAvatar(customUrlInput.trim())}
                    className={`relative w-14 h-14 rounded-xl border-2 p-1.5 transition-all flex items-center justify-center ${
                      avatarId === 'custom'
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-gray-200 dark:border-gray-700 border-dashed hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    {avatarId === 'custom' ? (
                      <img src={avatar} alt="Custom" className="w-full h-full object-contain" />
                    ) : (
                      <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    )}
                    <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 dark:text-gray-500">URL</span>
                  </button>
                </div>
                {(avatarId === 'custom' || customUrlInput) && (
                  <input
                    type="text"
                    value={customUrlInput}
                    onChange={(e) => setCustomUrlInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && customUrlInput.trim() && setCustomAvatar(customUrlInput.trim())}
                    placeholder="https://example.com/avatar.svg"
                    className="mt-5 w-full text-xs font-mono px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-amber-500"
                  />
                )}
              </div>
            </Card>
          </div>

          {/* Integrations */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Integrations</h2>
            <IntegrationsSection backendIntegrations={backendIntegrations} />
          </section>

          {/* Agents */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Agents</h2>
            {Object.keys(agentConfigs).length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {ROLES.map((role) => {
                  const config = agentConfigs[role];
                  if (!config) return null;
                  return (
                    <AgentCard
                      key={role}
                      role={role}
                      config={config}
                      onSave={(updated) => handleAgentSave(role, updated)}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/20 p-8 text-center">
                <p className="text-sm text-gray-400 dark:text-gray-500">Connect backend to configure agents</p>
              </div>
            )}
          </section>
        </>
      )}
    </motion.div>
  );
}
