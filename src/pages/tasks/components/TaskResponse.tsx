import { useState, useCallback } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import type { TaskSource } from '../types.ts';

export function TaskResponse({ response, source, sourceId, onApprove, isApproving, approved }: {
  response: string;
  source: TaskSource;
  sourceId?: string;
  onApprove?: () => void;
  isApproving?: boolean;
  approved?: boolean;
}) {
  const [raw, setRaw] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [response]);

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Agent Response</h2>
        {onApprove && (
          <button
            onClick={onApprove}
            disabled={isApproving}
            className={`inline-flex items-center gap-1.5 text-[11px] font-medium min-w-[90px] justify-center px-2.5 py-1 rounded-lg border transition-colors disabled:opacity-50 ${
              approved
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-100 dark:bg-emerald-900/25 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-900/40'
                : 'border-emerald-300 dark:border-emerald-700 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20'
            }`}
          >
            {approved ? (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.633 10.25c.806 0 1.533-.446 2.031-1.08a9.041 9.041 0 0 1 2.861-2.4c.723-.384 1.35-.956 1.653-1.715a4.498 4.498 0 0 0 .322-1.672V2.75a.75.75 0 0 1 .75-.75 2.25 2.25 0 0 1 2.25 2.25c0 1.152-.26 2.243-.723 3.218-.266.558.107 1.282.725 1.282m0 0h3.126c1.026 0 1.945.694 2.054 1.715.045.422.068.85.068 1.285a11.95 11.95 0 0 1-2.649 7.521c-.388.482-.987.729-1.605.729H13.48c-.483 0-.964-.078-1.423-.23l-3.114-1.04a4.501 4.501 0 0 0-1.423-.23H5.904m10.598-9.75H14.25M5.904 18.5c.083.205.173.405.27.602.197.4-.078.898-.523.898h-.908c-.889 0-1.713-.518-1.972-1.368a12 12 0 0 1-.521-3.507c0-1.553.295-3.036.831-4.398C3.387 9.953 4.167 9.5 5 9.5h1.053c.472 0 .745.556.5.96a8.958 8.958 0 0 0-1.302 4.665c0 1.194.232 2.333.654 3.375Z" />
              </svg>
            )}
            {isApproving ? '...' : approved ? 'Approved' : 'Approve'}
          </button>
        )}
      </div>
      <div className={`rounded-xl border shadow-sm overflow-hidden ${
        approved
          ? 'border-emerald-200 dark:border-emerald-800/50'
          : 'border-gray-200 dark:border-gray-700'
      } bg-white dark:bg-gray-800`}>
        <div className="bg-gray-50 dark:bg-gray-900/40 px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRaw(false)}
              className={`text-[10px] uppercase tracking-wider font-medium px-1.5 py-0.5 rounded transition-colors ${
                !raw
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              Formatted
            </button>
            <button
              onClick={() => setRaw(true)}
              className={`text-[10px] uppercase tracking-wider font-medium px-1.5 py-0.5 rounded transition-colors ${
                raw
                  ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
              }`}
            >
              Raw
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              {copied ? (
                <>
                  <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9.75a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                  </svg>
                  Copy
                </>
              )}
            </button>
            {source === 'shortcut' && sourceId && (
              <span className="text-[11px] font-mono font-medium text-gray-300 dark:text-gray-300">
                Shortcut #{sourceId}
              </span>
            )}
          </div>
        </div>

        {raw ? (
          <div className="p-4 font-mono text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed max-h-[600px] overflow-y-auto scrollbar-none">
            {response}
          </div>
        ) : (
          <div className="px-5 py-4 max-h-[600px] overflow-y-auto scrollbar-none text-[13.5px]">
            <MarkdownRenderer content={response} />
          </div>
        )}
      </div>
    </div>
  );
}
