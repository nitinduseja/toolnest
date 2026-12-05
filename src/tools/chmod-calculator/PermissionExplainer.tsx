import React from 'react';
import { Info, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ChmodState } from './types';
import { auditPermissions } from './chmodLogic';

interface PermissionExplainerProps {
  state: ChmodState;
}

export const PermissionExplainer: React.FC<PermissionExplainerProps> = ({ state }) => {
  const audit = auditPermissions(state);

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-on-surface">
          <Info className="h-4 w-4 text-primary" />
          Permission Breakdown & Security Audit
        </h3>
        {audit.warnings.length > 0 ? (
          <span className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-500">
            <AlertTriangle className="h-3 w-3" /> {audit.warnings.length} Security Notice
          </span>
        ) : (
          <span className="flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-500">
            <ShieldCheck className="h-3 w-3" /> Safe Profile
          </span>
        )}
      </div>

      {/* Role Explanations */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {audit.explanations.map(({ role, description, canRead, canWrite, canExecute }) => (
          <div
            key={role}
            className="space-y-2 rounded-xl border border-outline-variant/40 bg-surface p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-on-surface">{role}</span>
              <div className="flex items-center gap-1">
                <span
                  title={canRead ? 'Read granted' : 'Read denied'}
                  className={`py-0.2 rounded px-1.5 font-mono text-[10px] font-bold ${
                    canRead ? 'bg-primary/10 text-primary' : 'bg-surface-container text-outline/50'
                  }`}
                >
                  R
                </span>
                <span
                  title={canWrite ? 'Write granted' : 'Write denied'}
                  className={`py-0.2 rounded px-1.5 font-mono text-[10px] font-bold ${
                    canWrite
                      ? 'bg-indigo-500/10 text-indigo-500'
                      : 'bg-surface-container text-outline/50'
                  }`}
                >
                  W
                </span>
                <span
                  title={canExecute ? 'Execute granted' : 'Execute denied'}
                  className={`py-0.2 rounded px-1.5 font-mono text-[10px] font-bold ${
                    canExecute
                      ? 'bg-emerald-500/10 text-emerald-500'
                      : 'bg-surface-container text-outline/50'
                  }`}
                >
                  X
                </span>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-on-surface-variant">{description}</p>
          </div>
        ))}
      </div>

      {/* Security Warnings & Recommendations */}
      {audit.warnings.length > 0 && (
        <div className="space-y-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Security Advisories</span>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-xs text-on-surface-variant">
            {audit.warnings.map((warn) => (
              <li key={warn}>{warn}</li>
            ))}
          </ul>
          {audit.recommendations.length > 0 && (
            <div className="border-t border-amber-500/20 pt-1.5 text-xs text-on-surface">
              <span className="font-semibold text-primary">Recommendation: </span>
              {audit.recommendations.join(' ')}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
