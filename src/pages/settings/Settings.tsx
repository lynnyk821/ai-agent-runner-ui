import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '../../common/components/PageHeader.tsx';
import { useConfig } from './hooks/useSettings.ts';
import { mapIntegrations } from './api/settings.ts';
import { AGENT_ROLES } from './types.ts';
import { GitHubSection } from './components/GitHubSection.tsx';
import { IntegrationCard } from './components/IntegrationCard.tsx';
import { AgentCard } from './components/AgentCard.tsx';
import { UISection } from './components/UISection.tsx';
import { SettingsSkeleton, ErrorBanner } from './components/Skeletons.tsx';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{children}</h2>;
}

export function Settings() {
  const { data: config, isLoading, isError, refetch } = useConfig();

  const integrations = useMemo(
    () => mapIntegrations(config?.integrations ?? null).filter((i) => i.type !== 'github'),
    [config?.integrations],
  );

  if (isLoading) {
    return (
      <div className="space-y-8">
        <PageHeader title="Settings" description="Global platform configuration" />
        <SettingsSkeleton />
      </div>
    );
  }

  if (isError || !config) {
    return (
      <div className="space-y-8">
        <PageHeader title="Settings" description="Global platform configuration" />
        <ErrorBanner message="Failed to load configuration" onRetry={refetch} />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <PageHeader title="Settings" description="Global platform configuration" />

      {/* Appearance + Repositories */}
      <section>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="flex flex-col">
            <SectionTitle>Appearance</SectionTitle>
            <UISection className="flex-1" />
          </div>
          <div className="flex flex-col">
            <SectionTitle>Repositories</SectionTitle>
            <GitHubSection className="flex-1" />
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section>
        <SectionTitle>Integrations</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {integrations.map((i) => (
            <IntegrationCard key={i.type} integration={i} />
          ))}
        </div>
      </section>

      {/* Agents */}
      <section>
        <SectionTitle>Agents</SectionTitle>
        {Object.keys(config.agents).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {AGENT_ROLES.map((role) => {
              const agentConfig = config.agents[role];
              if (!agentConfig) return null;
              return <AgentCard key={role} role={role} config={agentConfig} />;
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/20 p-8 text-center">
            <p className="text-sm text-gray-400 dark:text-gray-500">Connect backend to configure agents</p>
          </div>
        )}
      </section>

    </motion.div>
  );
}
