import { useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../common/components/Card.tsx';
import { Toggle, SecretInput } from '../../../common/components/FormFields.tsx';
import { useUpdateIntegration } from '../hooks/useSettings.ts';
import type { IntegrationConfig } from '../types.ts';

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

const ICONS: Record<string, ReactNode> = {
  github: (
    <svg className="w-7 h-7 text-gray-300 dark:text-gray-400" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  ),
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

export function IntegrationCard({ integration }: { integration: IntegrationConfig }) {
  const [expanded, setExpanded] = useState(false);
  const [secrets, setSecrets] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    integration.secrets.forEach((s) => { initial[s.key] = s.value; });
    return initial;
  });

  const updateMutation = useUpdateIntegration();

  const handleSave = () => {
    updateMutation.mutate(
      { type: integration.type, secrets },
      { onSuccess: () => setExpanded(false) },
    );
  };

  return (
    <Card>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {ICONS[integration.type]}
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">{integration.name}</h3>
            <span className="text-[11px] text-gray-400 dark:text-gray-500 capitalize">{integration.type}</span>
          </div>
        </div>
        <Toggle enabled={integration.enabled} />
      </div>

      {/* Status */}
      <div className="space-y-2 mb-3">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500 dark:text-gray-400">Status</span>
          <span className={`flex items-center gap-1.5 ${statusColors[integration.status]}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dotColors[integration.status]}`} />
            {integration.status}
          </span>
        </div>
        {integration.lastSync && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">Last Sync</span>
            <span className="text-gray-600 dark:text-gray-300 text-xs">
              {new Date(integration.lastSync).toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Secrets toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between py-2 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400 dark:text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
      >
        <span className="flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
          </svg>
          Configure Secrets
        </span>
        <motion.svg
          className="w-3.5 h-3.5"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          animate={{ rotate: expanded ? 90 : 0 }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </motion.svg>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-2 space-y-2.5">
              {integration.secrets.map((secret) => (
                <div key={secret.key}>
                  <label className="text-[11px] text-gray-400 dark:text-gray-500 block mb-1">{secret.label}</label>
                  <SecretInput
                    value={secrets[secret.key] ?? ''}
                    onChange={(v) => setSecrets((prev) => ({ ...prev, [secret.key]: v }))}
                    placeholder={secret.masked ? '********' : `Enter ${secret.label.toLowerCase()}...`}
                  />
                </div>
              ))}
              <div className="flex justify-end pt-1">
                <button
                  onClick={handleSave}
                  disabled={updateMutation.isPending}
                  className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {updateMutation.isPending ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
