import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { useStreamStore, type StreamEvent, type ThreadMessage } from '../../stores/streamStore.ts';
import { MarkdownRenderer } from '../../pages/tasks/components/MarkdownRenderer.tsx';

// --- Formatters ---

function formatToolName(raw: string): string {
  return raw.replace(/^mcp__\w+__/, '').replace(/_/g, ' ');
}

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

// --- Tool events (collapsible) ---

function ToolEvents({ events }: { events: StreamEvent[] }) {
  const [expanded, setExpanded] = useState(false);
  const toolEvents = events.filter((e) => e.type === 'tool' || e.type === 'tool_error');

  if (toolEvents.length === 0) return null;

  return (
    <div className="mt-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-gray-300 transition-colors"
      >
        <svg
          className={`w-3 h-3 transition-transform ${expanded ? 'rotate-90' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
        <span className="font-mono">{toolEvents.length} tool call{toolEvents.length > 1 ? 's' : ''}</span>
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
            <div className="mt-1.5 ml-1 pl-3 border-l border-gray-700/50 space-y-1">
              {toolEvents.map((e) => (
                <div key={e.id} className="text-[11px] font-mono">
                  {e.type === 'tool' ? (
                    <span>
                      <span className="text-cyan-500">{formatToolName(String(e.data.tool ?? ''))}</span>
                      <span className="text-gray-600 ml-1.5">{String(e.data.input ?? '')}</span>
                    </span>
                  ) : (
                    <span className="text-red-400">{String(e.data.message ?? 'error')}</span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Result summary ---

function ResultSummary({ result }: { result: ThreadMessage['result'] }) {
  if (!result) return null;

  return (
    <div className="flex items-center gap-3 mt-2 text-[11px] text-gray-500 font-mono">
      {result.duration != null && <span>{formatDuration(result.duration)}</span>}
      {result.cost != null && <span>${result.cost.toFixed(2)}</span>}
      {result.turns != null && <span>{result.turns} turns</span>}
    </div>
  );
}

// --- Status indicator ---

const STATUS_COLORS: Record<string, string> = {
  PASSED: 'text-emerald-400',
  FAILED: 'text-red-400',
  WARNINGS: 'text-amber-400',
  INVESTIGATED: 'text-blue-400',
  ERROR: 'text-red-400',
  TIMEOUT: 'text-gray-400',
};

// --- User message bubble ---

function UserBubble({ message }: { message: ThreadMessage }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex justify-end"
    >
      <div className="max-w-[80%] bg-amber-600/15 border border-amber-600/20 rounded-2xl rounded-br-md px-4 py-2.5">
        <p className="text-sm text-gray-200 whitespace-pre-wrap">{message.content}</p>
        {message.agentRole && (
          <span className="text-[10px] text-amber-500/60 font-mono mt-1 block">{message.agentRole}</span>
        )}
      </div>
    </motion.div>
  );
}

// --- Agent message bubble ---

function AgentBubble({ message }: { message: ThreadMessage }) {
  const isWorking = message.status === 'starting' || message.status === 'streaming';
  const isDone = message.status === 'completed' || message.status === 'failed';
  const finalStatus = message.taskStatus;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="flex justify-start"
    >
      <div className="max-w-[85%]">
        {/* Working indicator */}
        {isWorking && !message.content && (
          <div className="flex items-center gap-2 mb-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-[11px] text-gray-500">working...</span>
          </div>
        )}

        {/* Text content */}
        {message.content && (
          <div className="bg-gray-800/60 border border-gray-700/50 rounded-2xl rounded-bl-md px-4 py-2.5 text-sm">
            <MarkdownRenderer content={message.content} />
          </div>
        )}

        {/* Tool calls */}
        <ToolEvents events={message.events} />

        {/* Result */}
        {isDone && <ResultSummary result={message.result} />}

        {/* Final status + link */}
        {isDone && finalStatus && (
          <div className="flex items-center gap-3 mt-2">
            <span className={`text-[11px] font-mono font-medium ${STATUS_COLORS[finalStatus] ?? 'text-gray-400'}`}>
              {finalStatus}
            </span>
            {message.taskId && (
              <Link
                to={`/tasks/${message.taskId}`}
                className="text-[11px] text-cyan-500/70 hover:text-cyan-400 transition-colors"
              >
                view details
              </Link>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// --- Main thread ---

const VISIBLE_LIMIT = 10;

export function ThreadView() {
  const messages = useStreamStore((s) => s.messages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const hasHidden = messages.length > VISIBLE_LIMIT && !showAll;
  const visibleMessages = hasHidden ? messages.slice(-VISIBLE_LIMIT) : messages;

  // Track events length of last agent message for auto-scroll
  const lastAgentEvents = messages.findLast((m) => m.role === 'agent')?.events.length ?? 0;

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, lastAgentEvents, autoScroll]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setAutoScroll(scrollHeight - scrollTop - clientHeight < 40);
  };

  if (messages.length === 0) return null;

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto scrollbar-none px-4 py-6 space-y-4"
    >
      {/* Show older messages button */}
      {hasHidden && (
        <div className="flex justify-center">
          <button
            onClick={() => setShowAll(true)}
            className="text-[11px] text-gray-500 hover:text-gray-300 px-3 py-1.5 rounded-lg hover:bg-gray-700/40 border border-gray-700/30 transition-colors"
          >
            Show {messages.length - VISIBLE_LIMIT} older messages
          </button>
        </div>
      )}

      <AnimatePresence initial={false}>
        {visibleMessages.map((msg) =>
          msg.role === 'user'
            ? <UserBubble key={msg.id} message={msg} />
            : <AgentBubble key={msg.id} message={msg} />
        )}
      </AnimatePresence>
    </div>
  );
}
