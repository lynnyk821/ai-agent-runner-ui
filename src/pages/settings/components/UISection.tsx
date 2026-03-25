import { useState, useRef } from 'react';
import { Card } from '../../../common/components/Card.tsx';
import { Toggle, TextInput } from '../../../common/components/FormFields.tsx';
import { useUIStore } from '../../../stores/uiStore.ts';
import { useAgentStore, avatars } from '../../../stores/agentStore.ts';

export function UISection({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useUIStore();
  const { avatarId, avatar, setAvatar, setCustomAvatar, clearCustomAvatar } = useAgentStore();
  const [showCustom, setShowCustom] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePlusClick = () => {
    setShowCustom(true);
  };

  const handleUrlSubmit = () => {
    if (customUrlInput.trim()) {
      setCustomAvatar(customUrlInput.trim());
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomAvatar(url);
    setShowCustom(false);
  };

  return (
    <Card className={className}>
      <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Dark Mode</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Darcula-inspired theme</p>
        </div>
        <Toggle enabled={theme === 'dark'} onChange={toggleTheme} />
      </div>
      <div className="py-3">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Agent Avatar</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 mb-3">Character displayed on the home page</p>
        <div className="flex items-center gap-3">
          {avatars.map((a) => (
            <button
              key={a.id}
              onClick={() => { setAvatar(a.id); setShowCustom(false); }}
              className={`relative w-14 h-14 rounded-xl border-2 p-1.5 transition-all ${
                avatarId === a.id
                  ? 'border-amber-500 bg-amber-500/10'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <img src={a.src} alt={a.name} className="w-full h-full object-contain" />
              <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 dark:text-gray-500">{a.name}</span>
            </button>
          ))}
          <button
            onClick={handlePlusClick}
            className={`relative w-14 h-14 rounded-xl border-2 p-1.5 transition-all flex items-center justify-center ${
              avatarId === 'custom'
                ? 'border-amber-500 bg-amber-500/10'
                : 'border-gray-200 dark:border-gray-700 border-dashed hover:border-gray-300 dark:hover:border-gray-600'
            }`}
          >
            {avatarId === 'custom' ? (
              <img src={avatar} alt="Custom" className="w-full h-full object-contain" />
            ) : (
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            )}
            <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] text-gray-400 dark:text-gray-500">Custom</span>
          </button>
        </div>

        {/* Custom avatar input */}
        {(showCustom || avatarId === 'custom') && (
          <div className="mt-5 space-y-2">
            <div className="flex items-center gap-2">
              <TextInput
                mono
                value={customUrlInput}
                onChange={(e) => setCustomUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlSubmit()}
                placeholder="https://example.com/avatar.svg"
                className="flex-1"
              />
              <button
                onClick={handleUrlSubmit}
                disabled={!customUrlInput.trim()}
                className="text-xs font-medium text-white bg-amber-600 hover:bg-amber-500 disabled:bg-gray-400 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
              >
                Apply
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-gray-400 dark:text-gray-500">or</span>
              <button
                onClick={() => fileRef.current?.click()}
                className="text-[11px] text-amber-600 dark:text-amber-400 hover:underline"
              >
                Upload image
              </button>
              {avatarId === 'custom' && (
                <>
                  <span className="text-[10px] text-gray-300 dark:text-gray-600">|</span>
                  <button
                    onClick={() => { clearCustomAvatar(); setShowCustom(false); setCustomUrlInput(''); }}
                    className="text-[11px] text-red-400 hover:text-red-500"
                  >
                    Remove
                  </button>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
