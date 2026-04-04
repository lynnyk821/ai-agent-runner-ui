import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { agents } from '../../data/agents.ts';
import type { AgentRole } from '../../types/index.ts';

interface TaskInputProps {
  onSubmit: (types: AgentRole[], description: string) => void;
  disabled?: boolean;
  compact?: boolean;
}

const agentMeta: Record<AgentRole, { icon: string; color: string; bg: string }> = {
  QA:          { icon: '🧪', color: 'text-amber-400',  bg: 'bg-amber-900/30 border-amber-700/50' },
  DEV:         { icon: '⚡', color: 'text-cyan-400',   bg: 'bg-cyan-900/30 border-cyan-700/50' },
  CODE_REVIEW: { icon: '🔍', color: 'text-pink-400',   bg: 'bg-pink-900/30 border-pink-700/50' },
  PM:          { icon: '📋', color: 'text-amber-300',  bg: 'bg-amber-900/20 border-amber-700/50' },
  BASE_AGENT:  { icon: '🤖', color: 'text-gray-300',   bg: 'bg-gray-700/50 border-gray-600/50' },
};

const agentHints: Record<AgentRole, string> = {
  QA: 'Run tests, check regressions',
  DEV: 'Write code, implement features',
  CODE_REVIEW: 'Review PR, check quality',
  PM: 'Summarize tasks, write specs',
  BASE_AGENT: 'Ask anything',
};

const placeholders = [
  'Run full QA suite on the auth module',
  'Implement dark mode toggle with persistence',
  'Review the latest PR for security issues',
  'Summarize open tasks for sprint planning',
  'Debug the failing webhook integration',
];

export function TaskInput({ onSubmit, disabled = false, compact = false }: TaskInputProps) {
  const [description, setDescription] = useState('');
  const [selectedAgents, setSelectedAgents] = useState<AgentRole[]>(['BASE_AGENT']);
  const [showDropdown, setShowDropdown] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % placeholders.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const addAgent = (role: AgentRole) => {
    if (!selectedAgents.includes(role)) {
      setSelectedAgents([...selectedAgents, role]);
    }
    setShowDropdown(false);
    textareaRef.current?.focus();
  };

  const removeAgent = (role: AgentRole) => {
    if (selectedAgents.length <= 1) return;
    setSelectedAgents(selectedAgents.filter((r) => r !== role));
  };

  const availableAgents = agents.filter((a) => !selectedAgents.includes(a.role));

  const handleSubmit = () => {
    const trimmed = description.trim();
    if (!trimmed || disabled) return;
    onSubmit(selectedAgents, trimmed);
    setDescription('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  };

  return (
    <div
      className={`relative rounded-2xl border transition-all duration-300 ${
        isFocused
          ? 'border-amber-600/50 dark:border-amber-500/40 shadow-lg shadow-amber-900/10 dark:shadow-amber-900/20'
          : 'border-gray-200/80 dark:border-gray-700 shadow-sm'
      } bg-white dark:bg-gray-800/80 backdrop-blur-sm`}
    >
      {/* Agent tags header — hidden in compact mode */}
      {!compact && (
        <div className="flex items-center flex-wrap gap-1.5 px-4 pt-3 pb-2 border-b border-gray-100 dark:border-gray-700/50">
          <AnimatePresence mode="popLayout">
            {selectedAgents.map((role) => {
              const m = agentMeta[role];
              return (
                <motion.span
                  key={role}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  className={`inline-flex items-center gap-1 text-xs font-mono font-medium pl-2 pr-1 py-1 rounded-lg border ${m.color} ${m.bg}`}
                >
                  <span>{m.icon}</span>
                  <span>{role}</span>
                  {selectedAgents.length > 1 && (
                    <button
                      onClick={() => removeAgent(role)}
                      className="ml-0.5 p-0.5 rounded hover:bg-white/10 transition-colors opacity-60 hover:opacity-100"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </motion.span>
              );
            })}
          </AnimatePresence>

          {/* Add agent button + dropdown */}
          {availableAgents.length > 0 && (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="inline-flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 px-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                agent
              </button>

              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 mt-2 z-[100] w-56 py-1.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-2xl"
                    style={{ top: '100%' }}
                  >
                    {availableAgents.map((a) => {
                      const m = agentMeta[a.role];
                      return (
                        <button
                          key={a.role}
                          onClick={() => addAgent(a.role)}
                          className="w-full flex items-center gap-3 px-3 py-2 text-left text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                          <span className="text-base">{m.icon}</span>
                          <div className="flex-1 min-w-0">
                            <div className={`font-mono font-medium text-xs ${m.color}`}>{a.role}</div>
                            <div className="text-xs text-gray-400 dark:text-gray-500 truncate">{agentHints[a.role]}</div>
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Pipeline hint when multiple agents */}
          {selectedAgents.length > 1 && (
            <span className="ml-auto text-[10px] text-gray-400 dark:text-gray-500 font-mono">
              pipeline: {selectedAgents.join(' → ')}
            </span>
          )}
        </div>
      )}

      {/* Textarea */}
      <div className="px-4 pt-3 pb-2">
        <textarea
          ref={textareaRef}
          value={description}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholders[placeholderIdx]}
          disabled={disabled}
          rows={1}
          className={`w-full text-sm text-gray-700 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 bg-transparent resize-none focus:outline-none leading-relaxed scrollbar-none ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          style={{ minHeight: 28 }}
        />
      </div>

      {/* Footer — hints + Run/Send button */}
      <div className={`flex items-center justify-between px-4 pb-3 ${compact ? 'pt-0' : 'pt-1'}`}>
        {!compact && (
          <div className="flex items-center gap-3 text-[11px] text-gray-400 dark:text-gray-500">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-mono text-[10px]">↵</kbd>
              run
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 font-mono text-[10px]">⇧↵</kbd>
              new line
            </span>
          </div>
        )}
        {compact && <div />}

        <button
          onClick={handleSubmit}
          disabled={!description.trim() || disabled}
          className={`flex items-center gap-2 font-medium text-white bg-amber-600 hover:bg-amber-500 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed rounded-xl transition-all hover:shadow-md hover:shadow-amber-900/20 disabled:shadow-none ${
            compact ? 'text-xs pl-3 pr-2 py-1.5' : 'text-sm pl-4 pr-3 py-1.5'
          }`}
        >
          {compact ? 'Send' : 'Run'}
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {compact ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 010 1.972l-11.54 6.347a1.125 1.125 0 01-1.667-.986V5.653z" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
