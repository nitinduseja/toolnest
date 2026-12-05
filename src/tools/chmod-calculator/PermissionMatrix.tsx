import React from 'react';
import {
  Shield,
  ShieldAlert,
  Check,
  User,
  Users,
  Globe,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ChmodState, PermissionRole, PermissionAction } from './types';
import { calculateRoleOctal } from './chmodLogic';

interface PermissionMatrixProps {
  state: ChmodState;
  onChange: (newState: ChmodState) => void;
}

export const PermissionMatrix: React.FC<PermissionMatrixProps> = ({ state, onChange }) => {
  const [showSpecial, setShowSpecial] = React.useState(false);

  const toggleAction = (role: PermissionRole, action: PermissionAction) => {
    onChange({
      ...state,
      [role]: {
        ...state[role],
        [action]: !state[role][action],
      },
    });
  };

  const setRoleAll = (role: PermissionRole, val: boolean) => {
    onChange({
      ...state,
      [role]: { read: val, write: val, execute: val },
    });
  };

  const toggleSpecial = (key: 'setuid' | 'setgid' | 'sticky') => {
    onChange({
      ...state,
      special: {
        ...state.special,
        [key]: !state.special[key],
      },
    });
  };

  const roles: Array<{
    key: PermissionRole;
    label: string;
    icon: React.ReactNode;
    symbol: string;
  }> = [
    {
      key: 'owner',
      label: 'Owner (User)',
      icon: <User className="h-4 w-4 text-primary" />,
      symbol: 'u',
    },
    {
      key: 'group',
      label: 'Group',
      icon: <Users className="h-4 w-4 text-indigo-500" />,
      symbol: 'g',
    },
    {
      key: 'others',
      label: 'Others (Public)',
      icon: <Globe className="h-4 w-4 text-amber-500" />,
      symbol: 'o',
    },
  ];

  const actions: Array<{ key: PermissionAction; label: string; val: number; symbol: string }> = [
    { key: 'read', label: 'Read (r)', val: 4, symbol: 'r' },
    { key: 'write', label: 'Write (w)', val: 2, symbol: 'w' },
    { key: 'execute', label: 'Execute (x)', val: 1, symbol: 'x' },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-on-surface">
          <Shield className="h-4 w-4 text-primary" />
          Permission Matrix
        </h3>
        <button
          type="button"
          onClick={() => onChange({ ...state, isDirectory: !state.isDirectory })}
          className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-all ${
            state.isDirectory
              ? 'border-primary/30 bg-primary/10 text-primary'
              : 'border-outline-variant bg-surface-container text-on-surface-variant hover:text-on-surface'
          }`}
        >
          {state.isDirectory ? '📁 Directory (d)' : '📄 File (-)'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {roles.map(({ key, label, icon, symbol }) => {
          const roleOctal = calculateRoleOctal(state[key]);
          return (
            <div
              key={key}
              className="space-y-3 rounded-xl border border-outline-variant/50 bg-surface p-3.5 transition-colors hover:border-outline-variant"
            >
              <div className="flex items-center justify-between border-b border-outline-variant/30 pb-2">
                <div className="flex items-center gap-2">
                  {icon}
                  <div>
                    <span className="text-xs font-bold text-on-surface">{label}</span>
                    <span className="ml-1 font-mono text-[10px] text-outline">({symbol})</span>
                  </div>
                </div>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface-container-high font-mono text-sm font-bold text-primary">
                  {roleOctal}
                </div>
              </div>

              <div className="space-y-1.5">
                {actions.map(({ key: actionKey, label: actionLabel, val }) => {
                  const checked = state[key][actionKey];
                  return (
                    <label
                      key={actionKey}
                      className={`flex cursor-pointer items-center justify-between rounded-lg p-2 text-xs font-medium transition-all ${
                        checked
                          ? 'border border-primary/20 bg-primary/10 text-on-surface'
                          : 'border border-transparent bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded text-[10px] transition-colors ${
                            checked ? 'bg-primary text-white' : 'border border-outline-variant'
                          }`}
                        >
                          {checked && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span>{actionLabel}</span>
                      </span>
                      <span className="font-mono text-[10px] text-outline">+{val}</span>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAction(key, actionKey)}
                        className="sr-only"
                      />
                    </label>
                  );
                })}
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setRoleAll(key, true)}
                  className="font-medium text-primary hover:underline"
                >
                  All
                </button>
                <span className="text-outline/40">•</span>
                <button
                  type="button"
                  onClick={() => setRoleAll(key, false)}
                  className="font-medium text-on-surface-variant hover:underline"
                >
                  None
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Special Permissions Toggle */}
      <div className="border-t border-outline-variant/40 pt-2">
        <button
          type="button"
          onClick={() => setShowSpecial(!showSpecial)}
          className="flex items-center gap-1.5 text-xs font-medium text-on-surface-variant transition-colors hover:text-on-surface"
        >
          {showSpecial ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
          Special Linux Permissions (Setuid, Setgid, Sticky Bit)
        </button>

        {showSpecial && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-3">
            {[
              {
                key: 'setuid' as const,
                title: 'SetUID (4000)',
                desc: 'Runs file with owner permissions',
                checked: state.special.setuid,
              },
              {
                key: 'setgid' as const,
                title: 'SetGID (2000)',
                desc: 'Runs with group privileges or inherits group',
                checked: state.special.setgid,
              },
              {
                key: 'sticky' as const,
                title: 'Sticky Bit (1000)',
                desc: 'Only file owners can delete (e.g. /tmp)',
                checked: state.special.sticky,
              },
            ].map(({ key, title, desc, checked }) => (
              <label
                key={key}
                className={`cursor-pointer rounded-xl border p-2.5 transition-all ${
                  checked
                    ? 'border-primary/30 bg-primary/10 text-on-surface'
                    : 'border-outline-variant/40 bg-surface text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
                    {key === 'setuid' && checked && (
                      <ShieldAlert className="h-3 w-3 text-red-500" />
                    )}
                    {title}
                  </span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSpecial(key)}
                    className="h-3.5 w-3.5 rounded text-primary focus:ring-primary"
                  />
                </div>
                <p className="mt-1 text-[11px] leading-snug text-outline">{desc}</p>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
