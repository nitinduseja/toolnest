import React, { useState, useMemo } from 'react';
import { Terminal, Copy, Check, Download, AlertTriangle, Layers, Trash2 } from 'lucide-react';
import { convertDockerRunToCompose, DOCKER_PRESETS } from './dockerLogic';
import { DockerPreset } from './types';
import { DockerPresetsBar } from './DockerPresetsBar';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadFile } from '@/lib/downloads';

export const DockerComposeConverterTool: React.FC = () => {
  const [command, setCommand] = useState<string>(DOCKER_PRESETS[0].command);
  const [copied, setCopied] = useState(false);

  const { yaml, parsed, warnings } = useMemo(() => {
    return convertDockerRunToCompose(command);
  }, [command]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(yaml);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    downloadFile(yaml, { filename: 'docker-compose.yml', mimeType: 'text/yaml' });
  };

  const handleSelectPreset = (preset: DockerPreset) => {
    setCommand(preset.command);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">Docker Run to Compose Converter</h2>
            <p className="mt-0.5 text-xs text-outline">
              Transform CLI docker run commands into production-ready docker-compose.yml files.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 rounded-xl border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface transition-all hover:bg-surface-container"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download YAML</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy YAML'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Presets */}
      <DockerPresetsBar onSelectPreset={handleSelectPreset} />

      {/* Dual Column Editor / Viewer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left: Input Docker Run Command */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs text-on-surface-variant">
            <span className="flex items-center gap-1.5 font-semibold">
              <Terminal className="h-3.5 w-3.5 text-primary" /> Docker Run Command
            </span>
            <button
              type="button"
              onClick={() => setCommand('')}
              className="rounded-lg p-1 transition-colors hover:bg-surface-container hover:text-red-500"
              title="Clear command"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <textarea
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="Paste docker run command here (e.g. docker run -d -p 80:80 nginx:alpine)..."
            className="h-64 w-full resize-y rounded-2xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        {/* Right: Output Docker Compose YAML */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1 text-xs text-on-surface-variant">
            <span className="font-semibold">Generated docker-compose.yml</span>
            <span className="font-mono text-[10px] text-outline">version: &quot;3.8&quot;</span>
          </div>
          <pre className="h-64 w-full overflow-auto rounded-2xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs leading-relaxed whitespace-pre text-on-surface select-text">
            <code>{yaml}</code>
          </pre>
        </div>
      </div>

      {/* Warnings & Parsed Summary */}
      {warnings.length > 0 && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs text-amber-600 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{warnings.join(' ')}</span>
        </div>
      )}

      {/* Parsed Attributes Pills */}
      <div className="space-y-2 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 shadow-xs">
        <span className="block text-xs font-bold text-on-surface">Parsed Attributes</span>
        <div className="flex flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-1.5 rounded-lg border border-outline-variant/40 bg-surface px-2.5 py-1 font-mono">
            <span className="text-outline">Image:</span>
            <span className="font-semibold text-primary">{parsed.image || 'None'}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-outline-variant/40 bg-surface px-2.5 py-1 font-mono">
            <span className="text-outline">Ports:</span>
            <span className="font-semibold text-on-surface">
              {parsed.ports.length > 0 ? parsed.ports.join(', ') : 'None'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-outline-variant/40 bg-surface px-2.5 py-1 font-mono">
            <span className="text-outline">Volumes:</span>
            <span className="font-semibold text-on-surface">{parsed.volumes.length}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg border border-outline-variant/40 bg-surface px-2.5 py-1 font-mono">
            <span className="text-outline">Env Vars:</span>
            <span className="font-semibold text-on-surface">
              {Object.keys(parsed.environment).length}
            </span>
          </div>
          {parsed.restart && (
            <div className="flex items-center gap-1.5 rounded-lg border border-outline-variant/40 bg-surface px-2.5 py-1 font-mono">
              <span className="text-outline">Restart:</span>
              <span className="font-semibold text-on-surface">{parsed.restart}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DockerComposeConverterTool;
