import { useState, type ReactNode } from 'react';

// --- Toggle ---

export function Toggle({ enabled, onChange }: { enabled: boolean; onChange?: () => void }) {
  return (
    <div
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full cursor-pointer transition-colors ${
        enabled ? 'bg-amber-600' : 'bg-gray-200 dark:bg-gray-600'
      }`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white transition-transform shadow-sm ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </div>
  );
}

// --- Base input classes ---

const BASE = 'text-xs rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:outline-none focus:border-amber-500 transition-colors';

// --- TextInput ---

interface TextInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  mono?: boolean;
  size?: 'sm' | 'md' | 'full';
}

const sizeClasses = {
  sm: 'w-20',
  md: 'w-40',
  full: 'w-full',
} as const;

export function TextInput({ mono, size, className = '', ...props }: TextInputProps) {
  return (
    <input
      {...props}
      className={`${BASE} px-2.5 py-1.5 ${mono ? 'font-mono' : ''} ${size ? sizeClasses[size] : ''} ${className}`}
    />
  );
}

// --- NumberInput ---

interface NumberInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  narrow?: boolean;
}

export function NumberInput({ narrow = true, className = '', ...props }: NumberInputProps) {
  return (
    <input
      type="number"
      {...props}
      className={`${BASE} font-mono px-2.5 py-1.5 text-center ${narrow ? 'w-20' : ''} ${className} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
    />
  );
}

// --- Select ---

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: readonly { value: string; label: string }[];
}

export function Select({ options, className = '', ...props }: SelectProps) {
  return (
    <select
      {...props}
      className={`${BASE} font-mono px-2.5 py-1.5 cursor-pointer pr-8 ${className}`}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

// --- SecretInput (password + eye toggle) ---

interface SecretInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SecretInput({ value, onChange, placeholder, className = '' }: SecretInputProps) {
  const [show, setShow] = useState(false);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${BASE} font-mono px-2.5 py-1.5 flex-1`}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          {show ? (
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
          ) : (
            <>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}

// --- FormField (label + input row) ---

interface FormFieldProps {
  label: string;
  children: ReactNode;
  description?: string;
}

export function FormField({ label, children, description }: FormFieldProps) {
  return (
    <div className="flex items-center justify-between py-2 gap-4">
      <div className="min-w-0">
        <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{label}</span>
        {description && <p className="text-[10px] text-gray-300 dark:text-gray-600 mt-0.5">{description}</p>}
      </div>
      {children}
    </div>
  );
}
