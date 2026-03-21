import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAgentStore } from '../../stores/agentStore.ts';
import { AgentActivity } from './AgentActivity.tsx';
import type { AgentState } from './AgentActivity.tsx';

const thoughts: Record<AgentState, string[]> = {
  idle: ['💤', '...', '☕'],
  working: [
    'Analyzing data...',
    'Running tests...',
    'Checking logs...',
    'Almost there!',
    'Found something!',
    'Processing...',
  ],
  done: ['All done!', 'Task complete!'],
};

export function AgentCharacter() {
  const [thought, setThought] = useState<string | null>(null);
  const avatar = useAgentStore((s) => s.avatar);

  // TODO: replace with real state from API
  const [agentState] = useState<AgentState>('idle');

  useEffect(() => {
    const pool = thoughts[agentState];
    if (agentState === 'done') return;

    const showThought = () => {
      const text = pool[Math.floor(Math.random() * pool.length)];
      setThought(text);
      setTimeout(() => setThought(null), 2000);
    };

    const baseDelay = agentState === 'idle' ? 8000 : 5000;
    const interval = setInterval(showThought, baseDelay + Math.random() * 3000);
    return () => clearInterval(interval);
  }, [agentState]);

  return (
    <div className="relative flex items-center justify-center">
      <AgentActivity state={agentState} />

      {/* Thought bubble */}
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

      {/* Floating agent */}
      <motion.div
        className="relative"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 rounded-full blur-xl pointer-events-none"
          style={{ width: 180, height: 20, background: 'rgba(0,0,0,0.06)' }}
        />

        <div style={{ width: 280, height: 280 }}>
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
