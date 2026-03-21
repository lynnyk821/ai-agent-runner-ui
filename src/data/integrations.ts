import type { Integration } from '../types/index.ts';

export const integrations: Integration[] = [
  {
    name: 'Slack',
    type: 'slack',
    enabled: true,
    status: 'connected',
    lastSync: '2026-03-15T11:02:00Z',
  },
  {
    name: 'Shortcut',
    type: 'shortcut',
    enabled: true,
    status: 'connected',
    lastSync: '2026-03-15T10:58:00Z',
  },
  {
    name: 'Sentry',
    type: 'sentry',
    enabled: false,
    status: 'disconnected',
    lastSync: null,
  },
];
