import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '../components/common/PageHeader.tsx';

type OpStatus = 'idle' | 'running' | 'done' | 'error';

interface OpResult {
  status: OpStatus;
  message?: string;
  syncId?: string;
}

type TrackedOp = {
  id: string;
  type: 'sync' | 'cleanup';
  label: string;
  addedAt: number;
};

const API_BASE = '/api/common/elastic';

function useOperation(onTrack?: (id: string, type: 'sync' | 'cleanup', label: string) => void, trackType?: 'sync' | 'cleanup', trackLabel?: string) {
  const [result, setResult] = useState<OpResult>({ status: 'idle' });

  const run = async (url: string, method: 'GET' | 'POST' = 'GET') => {
    setResult({ status: 'running' });
    try {
      const res = await fetch(url, { method });
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch { data = text; }

      if (res.ok) {
        const syncId = typeof data === 'object' ? (data.syncId ?? data.id ?? data.cleanup_id) : undefined;
        setResult({
          status: 'done',
          message: typeof data === 'string' ? data : JSON.stringify(data, null, 2),
          syncId: syncId ? String(syncId) : undefined,
        });
        if (syncId && onTrack && trackType) {
          onTrack(String(syncId), trackType, trackLabel ?? trackType);
        }
      } else {
        setResult({ status: 'error', message: `${res.status}: ${typeof data === 'string' ? data : JSON.stringify(data)}` });
      }
    } catch (e) {
      setResult({ status: 'error', message: e instanceof Error ? e.message : 'Network error' });
    }
  };

  return { result, run, reset: () => setResult({ status: 'idle' }) };
}

function OperationCard({ title, description, endpoint, method = 'GET', icon, params, onTrack, trackType, trackLabel }: {
  title: string;
  description: string;
  endpoint: string;
  method?: 'GET' | 'POST';
  icon: React.ReactNode;
  params?: { key: string; placeholder: string; required?: boolean }[];
  onTrack?: (id: string, type: 'sync' | 'cleanup', label: string) => void;
  trackType?: 'sync' | 'cleanup';
  trackLabel?: string;
}) {
  const { result, run, reset } = useOperation(onTrack, trackType, trackLabel);
  const [paramValues, setParamValues] = useState<Record<string, string>>({});

  const handleRun = () => {
    let url = endpoint;
    if (params) {
      const searchParams = new URLSearchParams();
      for (const p of params) {
        const val = paramValues[p.key]?.trim();
        if (val) searchParams.set(p.key, val);
      }
      const qs = searchParams.toString();
      if (qs) url += '?' + qs;
    }
    run(url, method);
  };

  const canRun = result.status !== 'running' && (!params?.some((p) => p.required && !paramValues[p.key]?.trim()));

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700/60 bg-white dark:bg-gray-800/50 p-3.5 flex flex-col gap-2.5 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
      <div className="flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700/50 flex items-center justify-center flex-shrink-0 text-gray-500 dark:text-gray-400">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{title}</h3>
            <span className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded flex-shrink-0 ${
              method === 'POST'
                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                : 'bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400'
            }`}>
              {method}
            </span>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 leading-tight">{description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {params ? params.map((p) => (
          <input
            key={p.key}
            type="text"
            value={paramValues[p.key] ?? ''}
            onChange={(e) => setParamValues((prev) => ({ ...prev, [p.key]: e.target.value }))}
            placeholder={p.placeholder}
            className="flex-1 text-xs font-mono px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-amber-500 min-w-0"
          />
        )) : (
          <div className="flex-1" />
        )}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {result.status !== 'idle' && (
            <button onClick={reset} className="text-[10px] text-gray-400 hover:text-gray-300 transition-colors px-1">
              Clear
            </button>
          )}
          <button
            onClick={handleRun}
            disabled={!canRun}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              result.status === 'running'
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-wait'
                : 'bg-amber-600 hover:bg-amber-500 text-white disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed'
            }`}
          >
            {result.status === 'running' ? (
              <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : 'Run'}
          </button>
        </div>
      </div>

      {result.status !== 'idle' && (
        <div className={`rounded-lg border p-2.5 text-xs font-mono overflow-x-auto scrollbar-none ${
          result.status === 'done'
            ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400'
            : result.status === 'error'
              ? 'border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400'
              : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-gray-500'
        }`}>
          {result.status === 'running' && 'Waiting for response...'}
          {result.syncId && (
            <div className="mb-1 text-[10px] text-gray-400 dark:text-gray-500">ID: {result.syncId}</div>
          )}
          {result.message && (
            <pre className="whitespace-pre-wrap break-all max-h-36 overflow-y-auto scrollbar-none">{result.message}</pre>
          )}
        </div>
      )}
    </div>
  );
}

// --- Progress Monitor ---

function ProgressTracker({ op, onRemove }: { op: TrackedOp; onRemove: () => void }) {
  const [data, setData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [polling, setPolling] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null);

  const fetchProgress = useCallback(async () => {
    const url = op.type === 'sync'
      ? `${API_BASE}/sync/progress?sync_id=${op.id}`
      : `${API_BASE}/candidates/cleanup/progress?cleanup_id=${op.id}`;
    try {
      const res = await fetch(url);
      const text = await res.text();
      if (res.ok) {
        setData(text);
        setError(null);
        setLastUpdated(new Date());

        // Auto-stop if completed
        try {
          const parsed = JSON.parse(text);
          const status = parsed.status ?? parsed.state;
          if (status && ['COMPLETED', 'DONE', 'FAILED', 'ERROR'].includes(String(status).toUpperCase())) {
            setPolling(false);
          }
        } catch { /* not json or no status field */ }
      } else {
        setError(`${res.status}: ${text}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error');
    }
  }, [op.id, op.type]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  useEffect(() => {
    if (polling) {
      intervalRef.current = setInterval(fetchProgress, 3000);
      return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  }, [polling, fetchProgress]);

  const togglePolling = () => setPolling((p) => !p);

  let parsedJson: string | null = null;
  if (data) {
    try {
      parsedJson = JSON.stringify(JSON.parse(data), null, 2);
    } catch {
      parsedJson = data;
    }
  }

  // Check if completed
  let isCompleted = false;
  if (data) {
    try {
      const parsed = JSON.parse(data);
      const status = parsed.status ?? parsed.state;
      isCompleted = status && ['COMPLETED', 'DONE'].includes(String(status).toUpperCase());
    } catch { /* ignore */ }
  }

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700/60 bg-white dark:bg-gray-800/50 p-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
            error ? 'bg-red-400' : isCompleted ? 'bg-emerald-400' : polling ? 'bg-amber-400 animate-pulse' : 'bg-gray-400'
          }`} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{op.label}</span>
              <span className="text-[9px] font-mono bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 px-1.5 py-0.5 rounded">
                {op.type === 'sync' ? 'sync' : 'cleanup'}
              </span>
            </div>
            <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500">ID: {op.id}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {lastUpdated && (
            <span className="text-[10px] text-gray-400 dark:text-gray-600">
              {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={togglePolling}
            className={`text-[10px] font-medium px-2 py-1 rounded-md transition-colors ${
              polling
                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-900/50'
                : 'bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {polling ? 'Polling' : 'Paused'}
          </button>
          <button
            onClick={() => { if (intervalRef.current) clearInterval(intervalRef.current); onRemove(); }}
            className="text-[10px] text-gray-400 hover:text-red-400 transition-colors px-1"
          >
            Remove
          </button>
        </div>
      </div>

      {/* Output */}
      {error ? (
        <div className="rounded-lg border border-red-200 dark:border-red-800/50 bg-red-50 dark:bg-red-900/10 p-2.5 text-xs font-mono text-red-600 dark:text-red-400">
          {error}
        </div>
      ) : parsedJson ? (
        <div className={`rounded-lg border p-2.5 text-xs font-mono overflow-x-auto scrollbar-none ${
          isCompleted
            ? 'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-900/10 text-emerald-700 dark:text-emerald-400'
            : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-gray-600 dark:text-gray-300'
        }`}>
          <pre className="whitespace-pre-wrap break-all max-h-48 overflow-y-auto scrollbar-none">{parsedJson}</pre>
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 p-2.5 text-xs font-mono text-gray-400">
          Fetching...
        </div>
      )}
    </div>
  );
}

function ProgressMonitor({ tracked, onAdd, onRemove }: {
  tracked: TrackedOp[];
  onAdd: (id: string, type: 'sync' | 'cleanup') => void;
  onRemove: (id: string) => void;
}) {
  const [manualId, setManualId] = useState('');
  const [manualType, setManualType] = useState<'sync' | 'cleanup'>('sync');

  const handleAdd = () => {
    const id = manualId.trim();
    if (!id) return;
    onAdd(id, manualType);
    setManualId('');
  };

  return (
    <section>
      <div className="flex items-center gap-2.5 mb-3">
        <div className="text-gray-400 dark:text-gray-500"><MonitorIcon /></div>
        <div className="flex-1">
          <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">Progress Monitor</h2>
          <p className="text-[11px] text-gray-400 dark:text-gray-500">Live tracking of running operations (polls every 3s)</p>
        </div>
      </div>

      {/* Manual add */}
      <div className="flex items-center gap-2 mb-3">
        <select
          value={manualType}
          onChange={(e) => setManualType(e.target.value as 'sync' | 'cleanup')}
          className="text-xs font-mono px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-amber-500"
        >
          <option value="sync">Sync</option>
          <option value="cleanup">Cleanup</option>
        </select>
        <input
          type="text"
          value={manualId}
          onChange={(e) => setManualId(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Enter sync_id or cleanup_id to track..."
          className="flex-1 text-xs font-mono px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:border-amber-500"
        />
        <button
          onClick={handleAdd}
          disabled={!manualId.trim()}
          className="text-xs font-medium px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-all"
        >
          Track
        </button>
      </div>

      {/* Tracked list */}
      {tracked.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-200 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/20 p-6 text-center">
          <p className="text-xs text-gray-400 dark:text-gray-500">
            No operations tracked. Run a sync or cleanup above, or enter an ID manually.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tracked.map((op) => (
            <ProgressTracker key={op.id} op={op} onRemove={() => onRemove(op.id)} />
          ))}
        </div>
      )}
    </section>
  );
}

// --- Section Header ---

function SectionHeader({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="flex items-center gap-2.5 mb-3">
      <div className="text-gray-400 dark:text-gray-500">{icon}</div>
      <div>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-200">{title}</h2>
        <p className="text-[11px] text-gray-400 dark:text-gray-500">{description}</p>
      </div>
    </div>
  );
}

// --- Icons ---

const SyncIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182" />
  </svg>
);

const CompanyIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" />
  </svg>
);

const GroupIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3H21m-3.75 3H21" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
  </svg>
);

const ReportIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
  </svg>
);

const EmailIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
  </svg>
);

const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
  </svg>
);

const MonitorIcon = () => (
  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-2.25m-7.5 0h7.5m-7.5 0-1 3m8.5-3 1 3m0 0 .5 1.5m-.5-1.5h-9.5m0 0-.5 1.5" />
  </svg>
);

const SectionSyncIcon = () => (
  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
  </svg>
);

const SectionReportsIcon = () => (
  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" />
  </svg>
);

const SectionCleanupIcon = () => (
  <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
  </svg>
);

// --- Main ---

export function Operations() {
  const [tracked, setTracked] = useState<TrackedOp[]>([]);

  const addTracked = useCallback((id: string, type: 'sync' | 'cleanup', label: string) => {
    setTracked((prev) => {
      if (prev.some((t) => t.id === id)) return prev;
      return [...prev, { id, type, label, addedAt: Date.now() }];
    });
  }, []);

  const removeTracked = useCallback((id: string) => {
    setTracked((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <PageHeader
        title="Operations"
        description="Elasticsearch sync and maintenance"
      />

      {/* Sync */}
      <section>
        <SectionHeader
          icon={<SectionSyncIcon />}
          title="Sync"
          description="Push data from PostgreSQL to Elasticsearch"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <OperationCard
            title="Sync Company"
            description="Sync all candidates for a company"
            icon={<CompanyIcon />}
            endpoint={`${API_BASE}/company/sync`}
            params={[{ key: 'company_id', placeholder: 'company_id', required: true }]}
            onTrack={addTracked}
            trackType="sync"
            trackLabel="Sync Company"
          />
          <OperationCard
            title="Sync Company Group"
            description="Sync all candidates for a company group"
            icon={<GroupIcon />}
            endpoint={`${API_BASE}/company/group/sync`}
            params={[{ key: 'group_id', placeholder: 'group_id', required: true }]}
            onTrack={addTracked}
            trackType="sync"
            trackLabel="Sync Company Group"
          />
          <OperationCard
            title="Sync Candidate"
            description="Sync a single candidate (async)"
            icon={<UserIcon />}
            endpoint={`${API_BASE}/candidate/sync`}
            params={[{ key: 'candidate_id', placeholder: 'candidate_id', required: true }]}
            onTrack={addTracked}
            trackType="sync"
            trackLabel="Sync Candidate"
          />
        </div>
      </section>

      {/* Reports */}
      <section>
        <SectionHeader
          icon={<SectionReportsIcon />}
          title="Reports"
          description="Generate and send data reports"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <OperationCard
            title="Mismatch Report"
            description="Candidates that differ between DB and ES"
            icon={<ReportIcon />}
            endpoint={`${API_BASE}/candidate/mismatch`}
            params={[{ key: 'company_id', placeholder: 'company_id', required: true }]}
          />
          <OperationCard
            title="Send Sync Report"
            description="Send sync report as HTML email"
            icon={<EmailIcon />}
            endpoint={`${API_BASE}/sync/report`}
            params={[{ key: 'sync_id', placeholder: 'sync_id', required: true }]}
          />
        </div>
      </section>

      {/* Cleanup */}
      <section>
        <SectionHeader
          icon={<SectionCleanupIcon />}
          title="Cleanup"
          description="Remove stale data and old sync entries"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <OperationCard
            title="ES ↔ DB Cleanup"
            description="Remove candidates from ES not in DB"
            icon={<TrashIcon />}
            endpoint={`${API_BASE}/candidates/cleanup`}
            params={[{ key: 'company_id', placeholder: 'company_id', required: true }]}
            onTrack={addTracked}
            trackType="cleanup"
            trackLabel="ES ↔ DB Cleanup"
          />
          <OperationCard
            title="ES ↔ DB Cleanup (Group)"
            description="Remove group candidates from ES not in DB"
            icon={<TrashIcon />}
            endpoint={`${API_BASE}/candidates/cleanup/group`}
            params={[{ key: 'group_id', placeholder: 'group_id', required: true }]}
            onTrack={addTracked}
            trackType="cleanup"
            trackLabel="ES ↔ DB Cleanup (Group)"
          />
          <OperationCard
            title="Cleanup Old Syncs"
            description="Remove sync entries older than 24h"
            icon={<SyncIcon />}
            endpoint={`${API_BASE}/sync/cleanup`}
            method="POST"
          />
        </div>
      </section>

      {/* Progress Monitor */}
      <ProgressMonitor
        tracked={tracked}
        onAdd={(id, type) => addTracked(id, type, `Manual ${type}`)}
        onRemove={removeTracked}
      />
    </motion.div>
  );
}
