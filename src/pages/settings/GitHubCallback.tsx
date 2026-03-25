import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { exchangeGitHubCode } from './api/settings.ts';

/**
 * OAuth callback page — opened in a popup.
 * Exchanges code for token, then closes itself.
 */
export function GitHubCallback() {
  const [searchParams] = useSearchParams();
  const called = useRef(false);

  const code = searchParams.get('code');

  useEffect(() => {
    if (!code || called.current) return;
    called.current = true;

    exchangeGitHubCode(code)
      .then(() => window.close())
      .catch(() => window.close());
  }, [code]);

  return (
    <div className="flex items-center justify-center h-screen bg-gray-900">
      <div className="text-center">
        <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        <p className="text-xs text-gray-400">Connecting...</p>
      </div>
    </div>
  );
}
