import React, { useState, useMemo } from 'react';
import {
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  Bot,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  Cpu,
  Layers,
  FileCode,
} from 'lucide-react';
import { parseUserAgent, UA_PRESETS } from './uaParserLogic';
import { UaPresetsBar } from './UaPresetsBar';
import { UaPreset } from './types';
import { copyToClipboard } from '@/lib/clipboard';

export const UserAgentParserTool: React.FC = () => {
  const [uaInput, setUaInput] = useState<string>(
    typeof navigator !== 'undefined' ? navigator.userAgent : UA_PRESETS[0].ua
  );
  const [activePresetId, setActivePresetId] = useState<string | undefined>(undefined);
  const [copiedUa, setCopiedUa] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const parsed = useMemo(() => parseUserAgent(uaInput), [uaInput]);

  const handleSelectPreset = (preset: UaPreset) => {
    setActivePresetId(preset.id);
    setUaInput(preset.ua);
  };

  const handleDetectSelf = () => {
    if (typeof navigator !== 'undefined' && navigator.userAgent) {
      setActivePresetId(undefined);
      setUaInput(navigator.userAgent);
    }
  };

  const handleCopyUa = async () => {
    const ok = await copyToClipboard(uaInput);
    if (ok) {
      setCopiedUa(true);
      setTimeout(() => setCopiedUa(false), 2000);
    }
  };

  const handleCopyJson = async () => {
    const ok = await copyToClipboard(JSON.stringify(parsed, null, 2));
    if (ok) {
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    }
  };

  const getDeviceIcon = () => {
    switch (parsed.device.type) {
      case 'Mobile':
        return <Smartphone className="h-5 w-5 text-primary" />;
      case 'Tablet':
        return <Tablet className="h-5 w-5 text-primary" />;
      case 'Bot':
        return <Bot className="h-5 w-5 text-amber-500" />;
      default:
        return <Monitor className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <Globe className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">
              User-Agent & Client Hints Parser
            </h2>
            <p className="mt-0.5 text-xs text-outline">
              Inspect, analyze, and breakdown browser, operating system, rendering engine, and
              device metadata.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDetectSelf}
            className="flex items-center gap-1.5 rounded-xl border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface transition-all hover:bg-surface-container"
            title="Auto-detect current device browser"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Detect My Browser</span>
          </button>
          <button
            type="button"
            onClick={handleCopyJson}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90"
          >
            {copiedJson ? <Check className="h-3.5 w-3.5" /> : <FileCode className="h-3.5 w-3.5" />}
            <span>{copiedJson ? 'Copied JSON!' : 'Export JSON'}</span>
          </button>
        </div>
      </div>

      {/* Preset Bar */}
      <UaPresetsBar onSelectPreset={handleSelectPreset} activeId={activePresetId} />

      {/* Input Textarea Card */}
      <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ua-input"
            className="text-xs font-bold tracking-wider text-on-surface uppercase"
          >
            User-Agent String
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUaInput('')}
              className="flex items-center gap-1 text-xs text-outline transition-colors hover:text-error"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
            <button
              type="button"
              onClick={handleCopyUa}
              className="flex items-center gap-1 text-xs text-outline transition-colors hover:text-primary"
            >
              {copiedUa ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedUa ? 'Copied' : 'Copy UA'}</span>
            </button>
          </div>
        </div>

        <textarea
          id="ua-input"
          value={uaInput}
          onChange={(e) => {
            setActivePresetId(undefined);
            setUaInput(e.target.value);
          }}
          rows={3}
          placeholder="Paste or enter any User-Agent string here..."
          className="w-full resize-y rounded-xl border border-outline-variant/60 bg-surface-container px-3.5 py-2.5 font-mono text-xs text-on-surface transition-all focus:ring-2 focus:ring-primary/40 focus:outline-hidden"
        />
      </div>

      {/* Bot Detection Banner */}
      {parsed.isBot && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-500">
          <Bot className="h-5 w-5 shrink-0" />
          <div className="text-xs">
            <span className="font-bold">Automated Crawler / Search Engine Bot Detected: </span>
            <span>{parsed.botDetails || 'Web Spider'}</span>
          </div>
        </div>
      )}

      {/* Visual Report Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Browser Card */}
        <div className="space-y-2 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-outline uppercase">
              Browser
            </span>
            <Globe className="h-4 w-4 text-primary" />
          </div>
          <div data-testid="ua-browser-name" className="text-xl font-bold text-on-surface">
            {parsed.browser.name}
          </div>
          <div className="font-mono text-xs text-outline">
            Version: <span className="font-semibold text-on-surface">{parsed.browser.version}</span>
          </div>
        </div>

        {/* Operating System Card */}
        <div className="space-y-2 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-outline uppercase">OS</span>
            <Cpu className="h-4 w-4 text-primary" />
          </div>
          <div data-testid="ua-os-name" className="text-xl font-bold text-on-surface">
            {parsed.os.name}
          </div>
          <div className="font-mono text-xs text-outline">
            Version: <span className="font-semibold text-on-surface">{parsed.os.version}</span>
          </div>
        </div>

        {/* Device Type Card */}
        <div className="space-y-2 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-outline uppercase">
              Device Type
            </span>
            {getDeviceIcon()}
          </div>
          <div data-testid="ua-device-type" className="text-xl font-bold text-on-surface">
            {parsed.device.type}
          </div>
          <div className="font-mono text-xs text-outline">
            Arch: <span className="font-semibold text-on-surface">{parsed.cpu.architecture}</span>
          </div>
        </div>

        {/* Rendering Engine Card */}
        <div className="space-y-2 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-outline uppercase">
              Engine
            </span>
            <Layers className="h-4 w-4 text-primary" />
          </div>
          <div data-testid="ua-engine-name" className="text-xl font-bold text-on-surface">
            {parsed.engine.name}
          </div>
          <div className="font-mono text-xs text-outline">
            Version: <span className="font-semibold text-on-surface">{parsed.engine.version}</span>
          </div>
        </div>
      </div>

      {/* JSON Inspection Details */}
      <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:p-5">
        <span className="text-xs font-bold tracking-wider text-on-surface uppercase">
          Parsed Metadata JSON
        </span>
        <pre className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container-highest/60 p-4 font-mono text-xs leading-relaxed text-on-surface">
          {JSON.stringify(parsed, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default UserAgentParserTool;
