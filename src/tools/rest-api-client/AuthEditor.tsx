import React from 'react';
import { KeyRound, Shield } from 'lucide-react';
import { AuthConfig, AuthType } from './types';

export interface AuthEditorProps {
  auth: AuthConfig;
  onChange: (auth: AuthConfig) => void;
}

const AUTH_TYPES: { id: AuthType; label: string }[] = [
  { id: 'none', label: 'No Auth' },
  { id: 'bearer', label: 'Bearer Token' },
  { id: 'basic', label: 'Basic Auth' },
  { id: 'apikey', label: 'API Key' },
];

export const AuthEditor: React.FC<AuthEditorProps> = ({ auth, onChange }) => {
  return (
    <div className="space-y-4">
      {/* Auth Type Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {AUTH_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange({ ...auth, type: t.id })}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
              auth.type === t.id
                ? 'border-primary bg-primary text-on-primary shadow-xs'
                : 'border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-high'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* None */}
      {auth.type === 'none' && (
        <div className="flex items-center gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 text-xs text-outline">
          <Shield className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>This request does not include any authorization credentials.</span>
        </div>
      )}

      {/* Bearer */}
      {auth.type === 'bearer' && (
        <div className="max-w-md space-y-2">
          <label className="block text-xs font-semibold text-outline">Token</label>
          <div className="flex items-center gap-2 rounded-lg border border-outline-variant bg-surface-container p-2">
            <KeyRound className="h-4 w-4 shrink-0 text-primary" />
            <input
              type="text"
              value={auth.bearerToken || ''}
              onChange={(e) => onChange({ ...auth, bearerToken: e.target.value })}
              placeholder="e.g. eyJhbGciOiJIUzI1NiIs..."
              className="w-full bg-transparent font-mono text-xs text-on-surface focus:outline-hidden"
            />
          </div>
          <p className="text-[11px] text-outline">
            Appends an &quot;Authorization: Bearer &lt;token&gt;&quot; header.
          </p>
        </div>
      )}

      {/* Basic */}
      {auth.type === 'basic' && (
        <div className="grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-outline">Username</label>
            <input
              type="text"
              value={auth.basicUser || ''}
              onChange={(e) => onChange({ ...auth, basicUser: e.target.value })}
              placeholder="admin"
              className="w-full rounded-lg border border-outline-variant bg-surface-container p-2 font-mono text-xs text-on-surface focus:outline-hidden"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-outline">Password</label>
            <input
              type="password"
              value={auth.basicPassword || ''}
              onChange={(e) => onChange({ ...auth, basicPassword: e.target.value })}
              placeholder="••••••••"
              className="w-full rounded-lg border border-outline-variant bg-surface-container p-2 font-mono text-xs text-on-surface focus:outline-hidden"
            />
          </div>
        </div>
      )}

      {/* API Key */}
      {auth.type === 'apikey' && (
        <div className="grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-outline">Key Name</label>
            <input
              type="text"
              value={auth.apiKeyName || ''}
              onChange={(e) => onChange({ ...auth, apiKeyName: e.target.value })}
              placeholder="X-API-Key"
              className="w-full rounded-lg border border-outline-variant bg-surface-container p-2 font-mono text-xs text-on-surface focus:outline-hidden"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-outline">Value</label>
            <input
              type="text"
              value={auth.apiKeyValue || ''}
              onChange={(e) => onChange({ ...auth, apiKeyValue: e.target.value })}
              placeholder="secret_key_..."
              className="w-full rounded-lg border border-outline-variant bg-surface-container p-2 font-mono text-xs text-on-surface focus:outline-hidden"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-outline">Add To</label>
            <select
              value={auth.apiKeyLocation || 'header'}
              onChange={(e) =>
                onChange({ ...auth, apiKeyLocation: e.target.value as 'header' | 'query' })
              }
              className="w-full rounded-lg border border-outline-variant bg-surface-container p-2 text-xs text-on-surface focus:outline-hidden"
            >
              <option value="header">Header</option>
              <option value="query">Query Parameter</option>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};
