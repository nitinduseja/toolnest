import React, { useState } from 'react';
import { Settings, X, Plus, Trash2 } from 'lucide-react';
import { Environment, KeyValueItem } from './types';

export interface EnvironmentModalProps {
  isOpen: boolean;
  environments: Environment[];
  onClose: () => void;
  onSaveEnvironments: (envs: Environment[]) => void;
}

export const EnvironmentModal: React.FC<EnvironmentModalProps> = ({
  isOpen,
  environments,
  onClose,
  onSaveEnvironments,
}) => {
  const [envs, setEnvs] = useState<Environment[]>(environments);
  const [selectedEnvId, setSelectedEnvId] = useState<string>(environments[0]?.id || '');

  if (!isOpen) return null;

  const activeEnv = envs.find((e) => e.id === selectedEnvId) || envs[0];

  const handleAddEnv = () => {
    const newEnv: Environment = {
      id: `env_${Date.now()}`,
      name: `Environment ${envs.length + 1}`,
      variables: [{ id: `v1`, key: 'baseUrl', value: 'https://api.example.com', enabled: true }],
    };
    const next = [...envs, newEnv];
    setEnvs(next);
    setSelectedEnvId(newEnv.id);
    onSaveEnvironments(next);
  };

  const handleUpdateActiveEnv = (updates: Partial<Environment>) => {
    if (!activeEnv) return;
    const next = envs.map((e) => (e.id === activeEnv.id ? { ...e, ...updates } : e));
    setEnvs(next);
    onSaveEnvironments(next);
  };

  const handleDeleteEnv = (id: string) => {
    const next = envs.filter((e) => e.id !== id);
    setEnvs(next);
    if (selectedEnvId === id && next.length > 0) {
      setSelectedEnvId(next[0].id);
    }
    onSaveEnvironments(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-on-surface">
              Manage Environments & Secrets
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="flex min-h-[300px] flex-1 flex-col overflow-hidden sm:flex-row">
          {/* Environments Sidebar */}
          <div className="max-h-36 w-full shrink-0 space-y-2 overflow-y-auto border-b border-outline-variant bg-surface-container-lowest p-3 sm:max-h-none sm:w-48 sm:border-r sm:border-b-0">
            <div className="flex items-center justify-between text-xs font-semibold text-outline">
              <span>ENVIRONMENTS</span>
              <button type="button" onClick={handleAddEnv} className="p-1 hover:text-primary">
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            {envs.map((e) => (
              <div
                key={e.id}
                onClick={() => setSelectedEnvId(e.id)}
                className={`flex cursor-pointer items-center justify-between rounded-lg p-2 text-xs font-medium ${
                  selectedEnvId === e.id
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-container'
                }`}
              >
                <span className="truncate">{e.name}</span>
                {envs.length > 1 && (
                  <button
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      handleDeleteEnv(e.id);
                    }}
                    className="p-0.5 hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Variables Table */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {activeEnv ? (
              <>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-outline">
                    Environment Name
                  </label>
                  <input
                    type="text"
                    value={activeEnv.name}
                    onChange={(e) => handleUpdateActiveEnv({ name: e.target.value })}
                    className="w-full rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-on-surface focus:outline-hidden"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-semibold text-outline">
                    Variables ({activeEnv.variables.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const newVar: KeyValueItem = {
                        id: `v_${Date.now()}`,
                        key: '',
                        value: '',
                        enabled: true,
                      };
                      handleUpdateActiveEnv({ variables: [...activeEnv.variables, newVar] });
                    }}
                    className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Variable</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {activeEnv.variables.map((item) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={(e) => {
                          const updated = activeEnv.variables.map((v) =>
                            v.id === item.id ? { ...v, enabled: e.target.checked } : v
                          );
                          handleUpdateActiveEnv({ variables: updated });
                        }}
                        className="h-4 w-4 rounded border-outline-variant text-primary"
                      />
                      <input
                        type="text"
                        value={item.key}
                        onChange={(e) => {
                          const updated = activeEnv.variables.map((v) =>
                            v.id === item.id ? { ...v, key: e.target.value } : v
                          );
                          handleUpdateActiveEnv({ variables: updated });
                        }}
                        placeholder="Variable Name"
                        className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container px-2 py-1 font-mono text-xs text-on-surface"
                      />
                      <input
                        type="text"
                        value={item.value}
                        onChange={(e) => {
                          const updated = activeEnv.variables.map((v) =>
                            v.id === item.id ? { ...v, value: e.target.value } : v
                          );
                          handleUpdateActiveEnv({ variables: updated });
                        }}
                        placeholder="Value"
                        className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface-container px-2 py-1 font-mono text-xs text-on-surface"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = activeEnv.variables.filter((v) => v.id !== item.id);
                          handleUpdateActiveEnv({ variables: updated });
                        }}
                        className="p-1 text-outline hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-xs text-outline italic">No environment selected.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
