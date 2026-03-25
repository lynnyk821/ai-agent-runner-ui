import { useState, useRef, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Card } from '../../../common/components/Card.tsx';
import {
  useRepos,
  useAddRepo,
  useAddLocalRepo,
  useDeleteRepo,
  usePullRepo,
  useGitHubConnection,
  useGitHubAuthorizeUrl,
  useDisconnectGitHub,
} from '../hooks/useSettings.ts';
import type { Repo } from '../types.ts';

// --- Helpers ---

function parseRepoUrl(input: string): { gitUrl: string; name: string; branch: string } | null {
  const trimmed = input.trim().replace(/\/+$/, '');
  const match = trimmed.match(/(?:https?:\/\/)?github\.com\/([^/]+)\/([^/.]+?)(?:\.git)?$/);
  if (!match) return null;
  const [, , repoName] = match;
  const gitUrl = trimmed.endsWith('.git') ? trimmed : `${trimmed}.git`;
  const normalized = gitUrl.startsWith('http') ? gitUrl : `https://${gitUrl}`;
  return { gitUrl: normalized, name: repoName, branch: 'main' };
}

function parseLocalPath(input: string): { name: string; localPath: string } | null {
  const trimmed = input.trim();
  if (!trimmed.startsWith('/')) return null;
  const name = trimmed.split('/').filter(Boolean).pop();
  if (!name) return null;
  return { name, localPath: trimmed };
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// --- Icons ---

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function FolderIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
    </svg>
  );
}

// --- Mode tabs ---

type AddMode = 'clone' | 'local';

const TAB_CLASSES = {
  active: 'text-gray-900 dark:text-white bg-white dark:bg-gray-700 shadow-sm',
  inactive: 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300',
} as const;

// --- Add repo input (clone mode) ---

function AddCloneInput() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const addMutation = useAddRepo();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = parseRepoUrl(url);
    if (!parsed) {
      setError('Paste a valid GitHub URL, e.g. github.com/org/repo');
      return;
    }
    addMutation.mutate(parsed, {
      onSuccess: () => { setUrl(''); setError(''); },
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={url}
          onChange={(e) => { setUrl(e.target.value); setError(''); }}
          placeholder="https://github.com/org/repo"
          className={`flex-1 text-xs font-mono px-3 py-2 rounded-lg border bg-white dark:bg-gray-700/50 text-gray-700 dark:text-gray-200 focus:outline-none transition-colors ${
            error
              ? 'border-red-400 dark:border-red-500 focus:border-red-500'
              : 'border-gray-200 dark:border-gray-600 focus:border-amber-500'
          }`}
        />
        <button
          type="submit"
          disabled={addMutation.isPending || !url.trim()}
          className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 w-16 py-2 rounded-lg transition-colors text-center"
        >
          {addMutation.isPending ? '...' : 'Clone'}
        </button>
      </div>
      {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
    </form>
  );
}

// --- Add repo input (local path mode) ---

function AddLocalInput() {
  const [path, setPath] = useState('');
  const [error, setError] = useState('');
  const addMutation = useAddLocalRepo();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const parsed = parseLocalPath(path);
    if (!parsed) {
      setError('Enter a valid absolute path, e.g. /home/user/projects/my-app');
      return;
    }
    addMutation.mutate(parsed, {
      onSuccess: () => { setPath(''); setError(''); },
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={path}
          onChange={(e) => { setPath(e.target.value); setError(''); }}
          placeholder="/home/user/projects/my-app"
          className={`flex-1 text-xs font-mono px-3 py-2 rounded-lg border bg-white dark:bg-gray-700/50 text-gray-700 dark:text-gray-200 focus:outline-none transition-colors ${
            error
              ? 'border-red-400 dark:border-red-500 focus:border-red-500'
              : 'border-gray-200 dark:border-gray-600 focus:border-amber-500'
          }`}
        />
        <button
          type="submit"
          disabled={addMutation.isPending || !path.trim()}
          className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 disabled:bg-gray-400 dark:disabled:bg-gray-600 w-16 py-2 rounded-lg transition-colors text-center"
        >
          {addMutation.isPending ? '...' : 'Add'}
        </button>
      </div>
      {error && <p className="text-[10px] text-red-500 mt-1">{error}</p>}
    </form>
  );
}

// --- Repo row ---

const STATUS_DOT: Record<string, string> = {
  ready: 'bg-emerald-500',
  cloning: 'bg-amber-500 animate-pulse',
  error: 'bg-red-500',
};

function RepoRow({ repo }: { repo: Repo }) {
  const deleteMutation = useDeleteRepo();
  const pullMutation = usePullRepo();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isLocal = !repo.gitUrl;

  return (
    <div className="flex items-center gap-3 py-2.5 group">
      <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT[repo.status]}`} />

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-900 dark:text-white truncate">{repo.name}</span>
          {repo.branch && (
            <span className="font-mono text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700/50 px-1.5 py-0.5 rounded shrink-0">
              {repo.branch}
            </span>
          )}
          {isLocal && (
            <span className="text-[9px] text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-600 px-1 py-0.5 rounded">
              local
            </span>
          )}
          {repo.status === 'cloning' && (
            <span className="text-[10px] text-amber-500 animate-pulse">cloning...</span>
          )}
        </div>
        {repo.localPath && (
          <p className="text-[10px] font-mono text-gray-300 dark:text-gray-600 truncate">{repo.localPath}</p>
        )}
        {repo.status === 'error' && repo.errorMessage && (
          <p className="text-[10px] text-red-500 mt-0.5 truncate">{repo.errorMessage}</p>
        )}
        {!isLocal && repo.lastPulledAt && repo.status === 'ready' && (
          <p className="text-[10px] text-gray-300 dark:text-gray-600">pulled {timeAgo(repo.lastPulledAt)}</p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        {!isLocal && repo.status === 'ready' && (
          <button
            onClick={() => pullMutation.mutate(repo.id)}
            disabled={pullMutation.isPending}
            className="text-[11px] text-cyan-600 dark:text-cyan-400 hover:underline disabled:opacity-40"
          >
            {pullMutation.isPending ? '...' : 'Pull'}
          </button>
        )}
        {confirmDelete ? (
          <div className="flex items-center gap-1">
            <button
              onClick={() => deleteMutation.mutate(repo.id, { onSuccess: () => setConfirmDelete(false) })}
              disabled={deleteMutation.isPending}
              className="text-[11px] text-red-500 hover:underline"
            >
              Yes
            </button>
            <button onClick={() => setConfirmDelete(false)} className="text-[11px] text-gray-400 hover:text-gray-300">
              No
            </button>
          </div>
        ) : (
          <button onClick={() => setConfirmDelete(true)} className="text-[11px] text-gray-400 hover:text-red-500">
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

// --- Disconnected state ---

function useOAuthPopup() {
  const [connecting, setConnecting] = useState(false);
  const queryClient = useQueryClient();
  const pollRef = useRef<ReturnType<typeof setInterval>>();

  const openPopup = useCallback((url: string) => {
    setConnecting(true);
    const w = 500, h = 700;
    const left = window.screenX + (window.outerWidth - w) / 2;
    const top = window.screenY + (window.outerHeight - h) / 2;
    const popup = window.open(url, 'github-oauth', `width=${w},height=${h},left=${left},top=${top}`);

    // Poll for popup closed
    pollRef.current = setInterval(() => {
      if (!popup || popup.closed) {
        clearInterval(pollRef.current);
        setConnecting(false);
        queryClient.invalidateQueries({ queryKey: ['github-connection'] });
      }
    }, 500);
  }, [queryClient]);

  return { connecting, openPopup };
}

function DisconnectedView() {
  const { data: authorizeUrl } = useGitHubAuthorizeUrl();
  const { data: repos, isLoading } = useRepos();
  const { connecting, openPopup } = useOAuthPopup();

  return (
    <div className="flex-1 flex flex-col">
      {/* GitHub connect prompt */}
      <div className="text-center pt-6 pb-3 mb-3">
        <GitHubIcon className="w-8 h-8 text-gray-200 dark:text-gray-600 mx-auto mb-2" />
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Connect GitHub to clone private repos</p>
        <button
          onClick={() => { if (authorizeUrl) openPopup(authorizeUrl); }}
          disabled={connecting}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-medium hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-60 transition-colors"
        >
          {connecting ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <GitHubIcon className="w-3.5 h-3.5" />
              Connect GitHub
            </>
          )}
        </button>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 border-t border-gray-100 dark:border-gray-700" />
        <span className="text-[10px] text-gray-300 dark:text-gray-600">or add a project manually</span>
        <div className="flex-1 border-t border-gray-100 dark:border-gray-700" />
      </div>

      {/* Local path input */}
      <div className="mb-4">
        <AddLocalInput />
      </div>

      {/* Repo list */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-10 rounded-lg bg-gray-100 dark:bg-gray-700/40 animate-pulse" />
          ))}
        </div>
      ) : repos && repos.length > 0 ? (
        <div className="divide-y divide-gray-50 dark:divide-gray-700/40">
          {repos.map((repo) => (
            <RepoRow key={repo.id} repo={repo} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

// --- Connected state ---

function ConnectedView() {
  const { data: connection } = useGitHubConnection();
  const { data: repos, isLoading } = useRepos();
  const disconnectMutation = useDisconnectGitHub();
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [mode, setMode] = useState<AddMode>('clone');

  return (
    <>
      {/* Header: connected account + actions */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {connection?.avatarUrl && (
            <img src={connection.avatarUrl} alt="" className="w-5 h-5 rounded-full" />
          )}
          <span className="text-sm font-medium text-gray-900 dark:text-white">{connection?.account}</span>
          <span className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-emerald-500">connected</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {confirmDisconnect ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => disconnectMutation.mutate(undefined, { onSuccess: () => setConfirmDisconnect(false) })}
                className="text-[10px] text-red-500 hover:underline"
              >
                Confirm
              </button>
              <button onClick={() => setConfirmDisconnect(false)} className="text-[10px] text-gray-400">Cancel</button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDisconnect(true)}
              className="text-[10px] text-gray-300 dark:text-gray-600 hover:text-red-500 transition-colors"
            >
              Disconnect
            </button>
          )}
        </div>
      </div>

      {/* Mode tabs + input */}
      <div className="mb-4">
        <div className="flex gap-1 p-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 w-fit mb-3">
          <button
            onClick={() => setMode('clone')}
            className={`text-[11px] px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              mode === 'clone' ? TAB_CLASSES.active : TAB_CLASSES.inactive
            }`}
          >
            <GitHubIcon className="w-3 h-3" />
            Clone
          </button>
          <button
            onClick={() => setMode('local')}
            className={`text-[11px] px-2.5 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
              mode === 'local' ? TAB_CLASSES.active : TAB_CLASSES.inactive
            }`}
          >
            <FolderIcon className="w-3 h-3" />
            Local path
          </button>
        </div>

        {mode === 'clone' ? <AddCloneInput /> : <AddLocalInput />}
      </div>

      {/* Repo list */}
      {isLoading ? (
        <div className="space-y-2">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-10 rounded-lg bg-gray-100 dark:bg-gray-700/40 animate-pulse" />
          ))}
        </div>
      ) : repos && repos.length > 0 ? (
        <div className="divide-y divide-gray-50 dark:divide-gray-700/40">
          {repos.map((repo) => (
            <RepoRow key={repo.id} repo={repo} />
          ))}
        </div>
      ) : (
        <div className="text-center py-4">
          <p className="text-xs text-gray-400 dark:text-gray-500">No repositories yet</p>
          <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-1">Clone a repo or add a local path above</p>
        </div>
      )}
    </>
  );
}

// --- Main section ---

export function GitHubSection({ className = '' }: { className?: string }) {
  const { data: connection, isLoading } = useGitHubConnection();
  const isConnected = connection?.status === 'connected';

  return (
    <Card className={className}>
      {isLoading ? (
        <div className="space-y-3 py-4">
          <div className="h-6 w-48 rounded bg-gray-100 dark:bg-gray-700/40 animate-pulse mx-auto" />
          <div className="h-4 w-32 rounded bg-gray-100 dark:bg-gray-700/40 animate-pulse mx-auto" />
        </div>
      ) : isConnected ? (
        <ConnectedView />
      ) : (
        <DisconnectedView />
      )}
    </Card>
  );
}
