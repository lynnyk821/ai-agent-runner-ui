import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '../components/common/PageHeader.tsx';
import { Card } from '../components/common/Card.tsx';
import { integrations } from '../data/integrations.ts';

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
    <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
    </svg>
  ),
  shortcut: (
    <svg className="w-8 h-8 text-cyan-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6.878V6a2.25 2.25 0 012.25-2.25h7.5A2.25 2.25 0 0118 6v.878m-12 0c.235-.083.487-.128.75-.128h10.5c.263 0 .515.045.75.128m-12 0A2.25 2.25 0 004.5 9v.878m13.5-3A2.25 2.25 0 0119.5 9v.878m0 0a2.246 2.246 0 00-.75-.128H5.25c-.263 0-.515.045-.75.128m15 0A2.25 2.25 0 0121 12v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6c0-.98.626-1.813 1.5-2.122" />
    </svg>
  ),
  sentry: (
    <svg className="w-8 h-8 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75c1.148 0 2.278.08 3.383.237 1.037.146 1.866.966 1.866 2.013 0 3.728-2.35 6.75-5.25 6.75S6.75 18.728 6.75 15c0-1.046.83-1.867 1.866-2.013A24.204 24.204 0 0112 12.75zm0 0c2.883 0 5.647.508 8.207 1.44a23.91 23.91 0 01-1.152-6.44c0-2.21.403-4.33 1.14-6.29A.75.75 0 0019.5 1H4.499a.75.75 0 00-.695.46 23.878 23.878 0 011.14 6.29 23.98 23.98 0 01-1.153 6.44A24.048 24.048 0 0112 12.75z" />
    </svg>
  ),
};

export function Integrations() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <PageHeader
        title="Integrations"
        description="External service connections and automation triggers"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {integrations.map((integration) => (
          <Card key={integration.name}>
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                {typeIcons[integration.type]}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {integration.name}
                  </h3>
                  <span className="text-xs text-gray-400 dark:text-gray-500 capitalize">
                    {integration.type}
                  </span>
                </div>
              </div>
              <div
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  integration.enabled ? 'bg-amber-600' : 'bg-gray-200 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform shadow-sm ${
                    integration.enabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Status</span>
                <span
                  className={`flex items-center gap-1.5 ${statusColors[integration.status]}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${dotColors[integration.status]}`}
                  />
                  {integration.status}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500 dark:text-gray-400">Last Sync</span>
                <span className="text-gray-600 dark:text-gray-300 text-xs">
                  {integration.lastSync
                    ? new Date(integration.lastSync).toLocaleString()
                    : 'Never'}
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </motion.div>
  );
}
