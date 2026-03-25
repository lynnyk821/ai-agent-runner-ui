import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import bmoAvatar from '../assets/agent-bmo.svg';
import jakeAvatar from '../assets/agent-jake.svg';
import finnAvatar from '../assets/agent-finn.svg';
import marcelineAvatar from '../assets/agent-marceline.svg';

export interface AgentAvatar {
  id: string;
  name: string;
  src: string;
}

export const avatars: AgentAvatar[] = [
  { id: 'bmo', name: 'BMO', src: bmoAvatar },
  { id: 'jake', name: 'Jake', src: jakeAvatar },
  { id: 'finn', name: 'Finn', src: finnAvatar },
  { id: 'marceline', name: 'Marcy', src: marcelineAvatar },
];

function resolveAvatar(id: string, customUrl: string | null): string {
  if (id === 'custom' && customUrl) return customUrl;
  const found = avatars.find((a) => a.id === id);
  return found?.src ?? bmoAvatar;
}

interface AgentStore {
  avatarId: string;
  customUrl: string | null;
  avatar: string;
  setAvatar: (id: string) => void;
  setCustomAvatar: (src: string) => void;
  clearCustomAvatar: () => void;
}

export const useAgentStore = create<AgentStore>()(
  persist(
    (set) => ({
      avatarId: 'bmo',
      customUrl: null,
      avatar: bmoAvatar,
      setAvatar: (id: string) => {
        set({ avatarId: id, avatar: resolveAvatar(id, null) });
      },
      setCustomAvatar: (src: string) => {
        set({ avatarId: 'custom', customUrl: src, avatar: src });
      },
      clearCustomAvatar: () => {
        set({ avatarId: 'bmo', customUrl: null, avatar: bmoAvatar });
      },
    }),
    {
      name: 'pulse-agent',
      partialize: (state) => ({
        avatarId: state.avatarId,
        customUrl: state.customUrl,
      }),
      onRehydrateStorage: () => (state: AgentStore | undefined) => {
        if (state) {
          state.avatar = resolveAvatar(state.avatarId, state.customUrl);
        }
      },
    }
  )
);
