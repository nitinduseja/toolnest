import React, { useState, useMemo } from 'react';
import { Share2, Copy, Check, Download, Code, RotateCcw } from 'lucide-react';
import { MetaTagsConfig, OgPreset } from './types';
import { generateMetaHtml, OG_PRESETS } from './ogLogic';
import { OgPresetsBar } from './OgPresetsBar';
import { OgConfigForm } from './OgConfigForm';
import { OgSocialPreviews } from './OgSocialPreviews';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadFile } from '@/lib/downloads';

export const OpenGraphPreviewTool: React.FC = () => {
  const [config, setConfig] = useState<MetaTagsConfig>(OG_PRESETS[0].config);
  const [activePresetId, setActivePresetId] = useState<string | undefined>('saas-landing');
  const [includeJsonLd, setIncludeJsonLd] = useState(true);
  const [copied, setCopied] = useState(false);

  const generatedHtml = useMemo(
    () => generateMetaHtml(config, includeJsonLd),
    [config, includeJsonLd]
  );

  const handleSelectPreset = (preset: OgPreset) => {
    setActivePresetId(preset.id);
    setConfig(preset.config);
  };

  const handleFormChange = (newConfig: MetaTagsConfig) => {
    setActivePresetId(undefined);
    setConfig(newConfig);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(generatedHtml);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    downloadFile(generatedHtml, { filename: 'meta-tags.html', mimeType: 'text/html' });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-12">
      {/* Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <Share2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">
              Meta Tags & Open Graph (OG) Previewer
            </h2>
            <p className="mt-0.5 text-xs text-outline">
              Live preview and generate meta tags for Google, Twitter/X, Facebook, LinkedIn,
              Discord, and Slack.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelectPreset(OG_PRESETS[0])}
            className="flex items-center gap-1.5 rounded-xl border border-outline-variant px-3 py-1.5 text-xs font-semibold text-outline transition-all hover:bg-surface-container hover:text-on-surface"
            title="Reset to default preset"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="flex items-center gap-1.5 rounded-xl border border-outline-variant px-3 py-1.5 text-xs font-semibold text-on-surface transition-all hover:bg-surface-container"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-primary/90"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied HTML!' : 'Copy Tags'}</span>
          </button>
        </div>
      </div>

      {/* Presets */}
      <OgPresetsBar onSelectPreset={handleSelectPreset} activeId={activePresetId} />

      {/* Main Workspace: 2-Column Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Form: 5 cols on lg */}
        <div className="lg:col-span-5">
          <OgConfigForm config={config} onChange={handleFormChange} />
        </div>

        {/* Right Preview: 7 cols on lg */}
        <div className="lg:col-span-7">
          <OgSocialPreviews config={config} />
        </div>
      </div>

      {/* Generated Meta Tags Drawer */}
      <div className="space-y-3 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-on-surface uppercase">
            <Code className="h-3.5 w-3.5 text-primary" />
            <span>Generated HTML &lt;head&gt; Meta Tags</span>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-outline select-none">
            <input
              type="checkbox"
              checked={includeJsonLd}
              onChange={(e) => setIncludeJsonLd(e.target.checked)}
              className="rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span>Include JSON-LD Schema</span>
          </label>
        </div>

        <pre className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container-highest/60 p-4 font-mono text-xs leading-relaxed text-on-surface">
          {generatedHtml}
        </pre>
      </div>
    </div>
  );
};

export default OpenGraphPreviewTool;
