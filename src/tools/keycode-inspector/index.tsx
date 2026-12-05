import React, { useState, useEffect, useCallback } from 'react';
import { Keyboard, Code, Copy, Check, ShieldAlert, RotateCcw } from 'lucide-react';
import { KeyEventRecord } from './types';
import { parseKeyboardEvent, getKeyDisplay } from './keycodeLogic';
import { KeyHistoryList } from './KeyHistoryList';
import { KeySnippetModal } from './KeySnippetModal';
import { VirtualKeyPad } from './VirtualKeyPad';
import { copyToClipboard } from '@/lib/clipboard';

const DEFAULT_EVENT = parseKeyboardEvent({
  key: 'Enter',
  code: 'Enter',
  keyCode: 13,
  which: 13,
  location: 0,
  ctrlKey: false,
  altKey: false,
  shiftKey: false,
  metaKey: false,
  repeat: false,
});

export const KeycodeInspectorTool: React.FC = () => {
  const [currentEvent, setCurrentEvent] = useState<KeyEventRecord>(DEFAULT_EVENT);
  const [history, setHistory] = useState<KeyEventRecord[]>([DEFAULT_EVENT]);
  const [showModal, setShowModal] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [interceptMode, setInterceptMode] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (interceptMode) {
        e.preventDefault();
      }
      const parsed = parseKeyboardEvent(e);
      setCurrentEvent(parsed);
      setHistory((prev) => [parsed, ...prev.filter((p) => p.code !== parsed.code).slice(0, 19)]);
    },
    [interceptMode]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleCopy = async (field: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1500);
    }
  };

  const handleSimulate = (record: KeyEventRecord) => {
    setCurrentEvent(record);
    setHistory((prev) => [record, ...prev.filter((p) => p.code !== record.code).slice(0, 19)]);
  };

  const keyDisplay = getKeyDisplay(currentEvent.key);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <Keyboard className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">
              Keycode & Keyboard Event Inspector
            </h2>
            <p className="mt-0.5 text-xs text-outline">
              Press any key on your keyboard to instantly inspect key codes, event properties, and
              modifiers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInterceptMode(!interceptMode)}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
              interceptMode
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-500'
                : 'border-outline-variant text-outline hover:bg-surface-container'
            }`}
            title="Prevent default browser actions (e.g. Tab, Space scroll, F5)"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Intercept: {interceptMode ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90"
          >
            <Code className="h-3.5 w-3.5" />
            <span>Generate Code</span>
          </button>
        </div>
      </div>

      {/* Main Big Key Display */}
      <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-outline-variant/60 bg-surface-container-low p-8 text-center shadow-xs sm:p-12">
        <div className="absolute top-4 right-4 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCurrentEvent(DEFAULT_EVENT);
              setHistory([DEFAULT_EVENT]);
            }}
            className="rounded-lg p-1.5 text-xs text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
            title="Reset to default"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="mb-2 text-xs font-bold tracking-widest text-outline uppercase">
          JavaScript keyCode / which
        </span>
        <div
          data-testid="hero-keycode"
          className="font-mono text-7xl font-black tracking-tight text-primary transition-transform duration-100 sm:text-9xl"
        >
          {currentEvent.keyCode}
        </div>
        <div
          data-testid="hero-key-display"
          className="mt-3 rounded-full border border-outline-variant/60 bg-surface-container px-4 py-1.5 font-mono text-sm font-semibold text-on-surface sm:text-base"
        >
          {keyDisplay}
        </div>

        {/* Modifiers Pill Strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {[
            { label: 'Control', active: currentEvent.ctrlKey },
            { label: 'Alt / Option', active: currentEvent.altKey },
            { label: 'Shift', active: currentEvent.shiftKey },
            { label: 'Meta / Cmd', active: currentEvent.metaKey },
            { label: 'Repeat', active: currentEvent.repeat },
          ].map((mod) => (
            <span
              key={mod.label}
              className={`rounded-xl border px-3 py-1 text-xs font-semibold transition-all ${
                mod.active
                  ? 'border-primary bg-primary font-bold text-white shadow-xs'
                  : 'border-outline-variant/40 bg-surface-container/50 text-outline/60'
              }`}
            >
              {mod.label}
            </span>
          ))}
        </div>
      </div>

      {/* Detailed Properties Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { key: 'event.key', label: 'event.key', val: currentEvent.key },
          { key: 'event.code', label: 'event.code', val: currentEvent.code },
          { key: 'event.which', label: 'event.which', val: String(currentEvent.which) },
          { key: 'event.location', label: 'location', val: currentEvent.locationName },
        ].map((item) => (
          <div
            key={item.key}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4"
          >
            <div>
              <span className="text-xs font-medium text-outline uppercase">{item.label}</span>
              <p className="mt-1 truncate font-mono text-base font-bold text-on-surface">
                {item.val || '""'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(item.key, item.val)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-outline-variant/60 bg-surface-container px-3 py-1.5 text-xs font-medium text-on-surface transition-all hover:bg-surface-container-high"
            >
              {copiedField === item.key ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Virtual Simulation Keypad */}
      <VirtualKeyPad onSimulate={handleSimulate} />

      {/* History Drawer / List */}
      <KeyHistoryList
        history={history}
        activeId={currentEvent.id}
        onSelect={setCurrentEvent}
        onClear={() => setHistory([])}
      />

      {/* Snippet Modal */}
      {showModal && <KeySnippetModal event={currentEvent} onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default KeycodeInspectorTool;
