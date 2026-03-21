import { useState, useCallback, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { TaskSource } from '../types.ts';

// --- Code Block with language header + copy ---

function CodeBlock({ className, children }: { className?: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const code = String(children).replace(/\n$/, '');
  const lang = className?.replace('language-', '') ?? '';

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [code]);

  return (
    <div className="my-3 rounded-lg border border-[#3c3f41] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#1e1e1e] border-b border-[#3c3f41]">
        <div className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-[#808080]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
          </svg>
          {lang && <span className="text-[11px] font-medium text-[#a9b7c6] capitalize">{lang}</span>}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] text-[#808080] hover:text-[#a9b7c6] transition-colors"
        >
          {copied ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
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
      </div>
      <pre className="px-4 py-3 overflow-x-auto bg-[#1e1e1e]">
        <code className="text-[12.5px] leading-[1.65] font-mono text-[#a9b7c6]">{code}</code>
      </pre>
    </div>
  );
}

// --- Inline code ---

function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className="px-1 py-0.5 rounded bg-[#ffffff0a] text-[#d4d4d4] text-[0.875em] font-mono">
      {children}
    </code>
  );
}

// --- Custom markdown components ---

const mdComponents = {
  h1: ({ children }: { children?: ReactNode }) => (
    <h1 className="text-[1.3em] font-bold text-[#e8e8e8] mt-6 mb-2 first:mt-0">{children}</h1>
  ),
  h2: ({ children }: { children?: ReactNode }) => (
    <h2 className="text-[1.15em] font-bold text-[#e8e8e8] mt-5 mb-2 first:mt-0">{children}</h2>
  ),
  h3: ({ children }: { children?: ReactNode }) => (
    <h3 className="text-[1.05em] font-semibold text-[#e8e8e8] mt-4 mb-1.5 first:mt-0">{children}</h3>
  ),
  p: ({ children }: { children?: ReactNode }) => (
    <p className="my-2.5 leading-[1.75] text-[#bbb]">{children}</p>
  ),
  strong: ({ children }: { children?: ReactNode }) => (
    <strong className="font-semibold text-[#e8e8e8]">{children}</strong>
  ),
  a: ({ href, children }: { href?: string; children?: ReactNode }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#5394ec] hover:text-[#6da8f5] underline underline-offset-2">
      {children}
    </a>
  ),
  ul: ({ children }: { children?: ReactNode }) => (
    <ul className="my-2.5 pl-5 space-y-1.5 list-disc marker:text-[#808080]">{children}</ul>
  ),
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="my-2.5 pl-5 space-y-1.5 list-decimal marker:text-[#808080]">{children}</ol>
  ),
  li: ({ children }: { children?: ReactNode }) => (
    <li className="leading-[1.7] text-[#bbb]">{children}</li>
  ),
  blockquote: ({ children }: { children?: ReactNode }) => (
    <blockquote className="my-3 pl-4 border-l-[3px] border-[#cc7832] text-[#999]">{children}</blockquote>
  ),
  hr: () => (
    <hr className="my-5 border-none border-t border-[#4e5254]" />
  ),
  table: ({ children }: { children?: ReactNode }) => (
    <div className="my-3 overflow-x-auto rounded-lg border border-[#3c3f41]">
      <table className="w-full text-[0.9em]">{children}</table>
    </div>
  ),
  thead: ({ children }: { children?: ReactNode }) => (
    <thead className="bg-[#1e1e1e]">{children}</thead>
  ),
  th: ({ children }: { children?: ReactNode }) => (
    <th className="px-3 py-2 text-left font-semibold text-[#e8e8e8] border-b border-[#4e5254]">{children}</th>
  ),
  td: ({ children }: { children?: ReactNode }) => (
    <td className="px-3 py-2 text-[#bbb] border-b border-[#3c3f41]">{children}</td>
  ),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  code: ({ className, children, ...props }: any) => {
    const isBlock = className || (typeof children === 'string' && children.includes('\n'));
    if (isBlock) return <CodeBlock className={className}>{children}</CodeBlock>;
    return <InlineCode {...props}>{children}</InlineCode>;
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pre: ({ children }: any) => <>{children}</>,
};

// --- Main component ---

export function TaskResponse({ response, source, sourceId }: {
  response: string;
  source: TaskSource;
  sourceId?: string;
}) {
  const [raw, setRaw] = useState(false);

  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">Agent Response</h2>
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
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
          {source === 'shortcut' && sourceId && (
            <span className="text-[10px] text-gray-400 dark:text-gray-500">
              Shortcut #{sourceId}
            </span>
          )}
        </div>

        {raw ? (
          <div className="p-4 font-mono text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed max-h-[600px] overflow-y-auto scrollbar-none">
            {response}
          </div>
        ) : (
          <div className="px-5 py-4 max-h-[600px] overflow-y-auto scrollbar-none text-[13.5px]">
            <Markdown remarkPlugins={[remarkGfm]} components={mdComponents} breaks>{response}</Markdown>
          </div>
        )}
      </div>
    </div>
  );
}
