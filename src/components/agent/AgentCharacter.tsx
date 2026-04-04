import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAgentStore } from '../../stores/agentStore.ts';
import { useStreamStore } from '../../stores/streamStore.ts';
import { AgentActivity } from './AgentActivity.tsx';
import type { AgentState } from './AgentActivity.tsx';

const idleThoughts = ['💤', '...', '☕'];

interface AgentCharacterProps {
  compact?: boolean;
}

export function AgentCharacter({ compact = false }: AgentCharacterProps) {
  const [thought, setThought] = useState<string | null>(null);
  const avatar = useAgentStore((s) => s.avatar);

  const messages = useStreamStore((s) => s.messages);

  const agentState: AgentState = useMemo(() => {
    const lastAgent = messages.findLast((m) => m.role === 'agent');
    if (!lastAgent) return 'idle';
    if (lastAgent.status === 'streaming' || lastAgent.status === 'starting') return 'working';
    if (lastAgent.status === 'completed' || lastAgent.status === 'failed') return 'done';
    return 'idle';
  }, [messages]);

  // Get latest tool/text event for working thoughts
  const latestEventText = useMemo(() => {
    const lastAgent = messages.findLast((m) => m.role === 'agent');
    if (!lastAgent) return null;
    for (let i = lastAgent.events.length - 1; i >= 0; i--) {
      const e = lastAgent.events[i];
      if (e.type === 'text') return String(e.data.content ?? '');
      if (e.type === 'tool') {
        return String(e.data.tool ?? '').replace(/^mcp__\w+__/, '').replace(/_/g, ' ');
      }
    }
    return null;
  }, [messages]);

  useEffect(() => {
    if (compact || agentState === 'done') {
      setThought(null);
      return;
    }

    if (agentState === 'working') {
      const show = () => {
        const text = latestEventText ?? 'Processing...';
        setThought(text.length > 40 ? text.slice(0, 40) + '...' : text);
        setTimeout(() => setThought(null), 2500);
      };
      const interval = setInterval(show, 4000 + Math.random() * 2000);
      show();
      return () => clearInterval(interval);
    }

    const show = () => {
      const text = idleThoughts[Math.floor(Math.random() * idleThoughts.length)];
      setThought(text);
      setTimeout(() => setThought(null), 2000);
    };
    const interval = setInterval(show, 8000 + Math.random() * 3000);
    return () => clearInterval(interval);
  }, [agentState, latestEventText, compact]);

  const size = compact ? 80 : 280;

  return (
    <div className="relative flex items-center justify-center">
      {!compact && <AgentActivity state={agentState} />}

      {/* Thought bubble — only in full mode */}
      {!compact && (
        <AnimatePresence>
          {thought && (
            <motion.div
              className="absolute -top-8 right-0 translate-x-24 z-10"
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.8 }}
              transition={{ duration: 0.3 }}
            >
              <div className="absolute -bottom-3 left-6 w-3 h-3 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm" />
              <div className="absolute -bottom-7 left-2 w-2 h-2 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm" />
              <div className="bg-white dark:bg-gray-800 rounded-2xl px-5 py-3 shadow-lg border border-gray-100 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{thought}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Floating agent */}
      <motion.div
        className="relative"
        animate={compact ? {} : { y: [0, -10, 0] }}
        transition={compact ? {} : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        {!compact && (
          <div
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-full blur-xl pointer-events-none"
            style={{ width: 180, height: 20, background: 'rgba(0,0,0,0.06)' }}
          />
        )}

        <div style={{ width: size, height: size }}>
          <img
            src={avatar}
            alt="Agent"
            className="w-full h-full object-contain select-none pointer-events-none"
            draggable={false}
          />
        </div>
      </motion.div>
    </div>
  );
}
