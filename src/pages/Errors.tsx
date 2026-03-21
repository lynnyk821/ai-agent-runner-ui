import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeader } from '../components/common/PageHeader.tsx';
import { StatusBadge } from '../components/common/StatusBadge.tsx';
import { errors } from '../data/errors.ts';
import type { Severity, ErrorChannel } from '../types/index.ts';

const PAGE_SIZE = 10;

const channelMeta: Record<ErrorChannel, { label: string; icon: string; color: string }> = {
  logs:    { label: 'Logs',    icon: '>', color: 'text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700' },
  slack:   { label: 'Slack',   icon: '#', color: 'text-purple-500 dark:text-pink-400 bg-purple-50 dark:bg-pink-900/20' },
  sentry:  { label: 'Sentry',  icon: '!', color: 'text-orange-500 dark:text-amber-400 bg-orange-50 dark:bg-amber-900/20' },
  webhook: { label: 'Webhook', icon: '⚡', color: 'text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20' },
};

const severityOptions: (Severity | 'all')[] = ['all', 'critical', 'error', 'warning', 'info'];
const channelOptions: (ErrorChannel | 'all')[] = ['all', 'logs', 'slack', 'sentry', 'webhook'];

function ChannelBadge({ channel }: { channel: ErrorChannel }) {
  const m = channelMeta[channel];
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${m.color}`}>
      <span>{m.icon}</span>
      {m.label}
    </span>
  );
}

export function Errors() {
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [channelFilter, setChannelFilter] = useState<ErrorChannel | 'all'>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [expandedThreads, setExpandedThreads] = useState<Set<string>>(new Set());

  const toggleThread = (threadId: string) => {
    setExpandedThreads((prev) => {
      const next = new Set(prev);
      if (next.has(threadId)) next.delete(threadId);
      else next.add(threadId);
      return next;
    });
  };

  // Filter and group
  const filtered = useMemo(() => {
    let items = errors.filter((e) => !e.parentId); // Only root errors (no thread children)

    if (severityFilter !== 'all') {
      items = items.filter((e) => e.severity === severityFilter);
    }
    if (channelFilter !== 'all') {
      items = items.filter((e) => e.channel === channelFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (e) =>
          e.message.toLowerCase().includes(q) ||
          e.source.toLowerCase().includes(q)
      );
    }
    return items;
  }, [severityFilter, channelFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Get thread children for a given threadId
  const getThreadChildren = (threadId: string) =>
    errors.filter((e) => e.parentId && e.threadId === threadId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <PageHeader
        title="System Errors"
        description="Runtime errors, warnings and reports from all channels"
      />

      {/* Filters bar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search errors..."
            className="w-full text-sm pl-9 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Severity filter */}
        <div className="flex items-center gap-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-1">
          {severityOptions.map((s) => (
            <button
              key={s}
              onClick={() => { setSeverityFilter(s); setPage(1); }}
              className={`text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors capitalize ${
                severityFilter === s
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Channel filter */}
        <div className="flex items-center gap-1 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-1">
          {channelOptions.map((c) => (
            <button
              key={c}
              onClick={() => { setChannelFilter(c); setPage(1); }}
              className={`text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors capitalize ${
                channelFilter === c
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Count */}
        <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">
          {filtered.length} error{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Error list */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {pageItems.map((error) => {
            const threadChildren = error.threadId ? getThreadChildren(error.threadId) : [];
            const hasThread = threadChildren.length > 0;
            const threadOpen = error.threadId ? expandedThreads.has(error.threadId) : false;

            return (
              <motion.div
                key={error.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {/* Main error row */}
                <div
                  className={`rounded-xl border bg-white dark:bg-gray-800 shadow-sm transition-colors ${
                    error.acknowledged
                      ? 'border-gray-100 dark:border-gray-700 opacity-60'
                      : 'border-gray-200 dark:border-gray-700'
                  } ${hasThread ? 'rounded-b-none border-b-0' : ''} ${hasThread && threadOpen ? '' : hasThread ? 'rounded-b-xl border-b' : ''}`}
                >
                  <div className="flex items-start justify-between gap-4 p-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <StatusBadge severity={error.severity} label={error.severity} />
                        <ChannelBadge channel={error.channel} />
                        <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                          {error.source}
                        </span>
                        {error.acknowledged && (
                          <span className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-0.5">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                            ack
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-200">{error.message}</p>
                    </div>
                    <span className="text-[11px] text-gray-400 dark:text-gray-500 whitespace-nowrap flex-shrink-0">
                      {new Date(error.createdAt).toLocaleString()}
                    </span>
                  </div>

                  {/* Thread toggle */}
                  {hasThread && (
                    <button
                      onClick={() => toggleThread(error.threadId!)}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs text-amber-600 dark:text-amber-400 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors border-t border-gray-100 dark:border-gray-700/50"
                    >
                      <motion.svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                        animate={{ rotate: threadOpen ? 90 : 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                      </motion.svg>
                      {threadChildren.length} related {threadChildren.length === 1 ? 'entry' : 'entries'}
                    </button>
                  )}
                </div>

                {/* Thread children */}
                <AnimatePresence>
                  {hasThread && threadOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="border-x border-b border-gray-200 dark:border-gray-700 rounded-b-xl bg-gray-50 dark:bg-gray-900/40 divide-y divide-gray-100 dark:divide-gray-700/50">
                        {threadChildren.map((child) => (
                          <div key={child.id} className="flex items-start justify-between gap-4 p-4 pl-8">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <ChannelBadge channel={child.channel} />
                                <span className="text-xs font-mono text-gray-400 dark:text-gray-500">{child.source}</span>
                              </div>
                              <p className="text-sm text-gray-600 dark:text-gray-300">{child.message}</p>
                            </div>
                            <span className="text-[11px] text-gray-400 dark:text-gray-500 whitespace-nowrap flex-shrink-0">
                              {new Date(child.createdAt).toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 text-xs font-medium rounded-lg transition-colors ${
                p === currentPage
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>
      )}
    </motion.div>
  );
}
