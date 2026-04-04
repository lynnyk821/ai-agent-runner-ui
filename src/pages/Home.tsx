import { motion, AnimatePresence } from 'framer-motion';
import { AgentCharacter } from '../components/agent/AgentCharacter.tsx';
import { TaskInput } from '../components/agent/TaskInput.tsx';
import { ThreadView } from '../components/agent/ThreadView.tsx';
import { useStreamStore, isThreadActive, isAgentWorking } from '../stores/streamStore.ts';
import { useNotificationStore } from '../stores/notificationStore.ts';
import { useTaskStream } from '../hooks/useTaskStream.ts';
import { runAgent, replyToTask } from './tasks/api/tasks.ts';
import type { AgentRole } from '../types/index.ts';

export function Home() {
  const messages = useStreamStore((s) => s.messages);
  const activeTaskNumericId = useStreamStore((s) => s.activeTaskNumericId);
  const threadTaskNumericId = useStreamStore((s) => s.threadTaskNumericId);
  const sendMessage = useStreamStore((s) => s.sendMessage);
  const addReply = useStreamStore((s) => s.addReply);
  const reset = useStreamStore((s) => s.reset);

  const hasThread = isThreadActive(messages);
  const working = isAgentWorking(messages);

  useTaskStream(activeTaskNumericId);

  const handleSubmit = async (types: AgentRole[], description: string) => {
    const role = types[0];

    // Follow-up within same task
    if (hasThread && threadTaskNumericId) {
      try {
        addReply(description);
        await replyToTask(threadTaskNumericId, description);
      } catch {
        useNotificationStore.getState().add('error', 'Failed to send reply');
      }
      return;
    }

    // First message — create new task
    try {
      const { taskId } = await runAgent(role, description);
      sendMessage(description, taskId, role);
    } catch {
      useNotificationStore.getState().add('error', 'Failed to start agent');
    }
  };

  // --- Idle: centered agent + input ---
  if (!hasThread) {
    return (
      <div className="relative flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] overflow-hidden">
        <Background />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <AgentCharacter />
        </motion.div>

        <motion.div
          className="mt-8 w-full max-w-2xl px-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <TaskInput onSubmit={handleSubmit} />
        </motion.div>
      </div>
    );
  }

  // --- Thread mode ---
  return (
    <div className="relative flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      <Background />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-3 border-b border-gray-700/30">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, type: 'spring' }}
          className="flex items-center gap-3"
        >
          <AgentCharacter compact />
          <div className="flex flex-col">
            <span className="text-sm font-medium text-gray-200">Agent</span>
            <AnimatePresence mode="wait">
              {working ? (
                <motion.span
                  key="working"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[11px] text-amber-500 flex items-center gap-1"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  working...
                </motion.span>
              ) : (
                <motion.span
                  key="ready"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-[11px] text-gray-500"
                >
                  ready
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <button
          onClick={reset}
          className="text-[11px] text-gray-500 hover:text-gray-300 px-2.5 py-1.5 rounded-lg hover:bg-gray-700/40 transition-colors"
        >
          New thread
        </button>
      </div>

      {/* Thread */}
      <div className="flex-1 overflow-hidden flex flex-col max-w-3xl w-full mx-auto">
        <ThreadView />

        {/* Input at bottom */}
        <div className="px-4 pb-4 pt-2">
          <TaskInput onSubmit={handleSubmit} disabled={working} compact />
        </div>
      </div>
    </div>
  );
}

function Background() {
  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none dark:opacity-50"
        style={{
          background: 'radial-gradient(ellipse at 50% 40%, rgba(204,120,50,0.04) 0%, rgba(104,151,187,0.02) 40%, transparent 70%)',
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.06]"
        style={{
          backgroundImage: 'radial-gradient(circle, #cc7832 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
    </>
  );
}
