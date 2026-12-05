import React, { useState, useMemo } from 'react';
import { Copy, Check, Code2, Sparkles } from 'lucide-react';
import { MetaTagConfig } from './types';
import { DEFAULT_META_CONFIG, generateMetaHtml, calculateLengthStatus } from './metaLogic';
import { SocialPreviews } from './SocialPreviews';
import { copyToClipboard } from '@/lib/clipboard';

export const MetaTagPreviewTool: React.FC = () => {
  const [config, setConfig] = useState<MetaTagConfig>(DEFAULT_META_CONFIG);
  const [copied, setCopied] = useState<boolean>(false);

  const titleStatus = useMemo(() => calculateLengthStatus(config.title, 30, 60), [config.title]);
  const descStatus = useMemo(
    () => calculateLengthStatus(config.description, 100, 160),
    [config.description]
  );
  const metaHtml = useMemo(() => generateMetaHtml(config), [config]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(metaHtml);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-on-surface">
              Open Graph &amp; SEO Meta Tag Studio
            </h2>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              Studio Tool
            </span>
          </div>
          <p className="mt-0.5 text-xs text-outline">
            Craft high-converting meta tags and preview real-time cards for Google, Twitter/X,
            LinkedIn, and Discord.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setConfig(DEFAULT_META_CONFIG)}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>Reset Sample</span>
        </button>
      </div>

      {/* Inputs Form */}
      <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
        <h3 className="text-xs font-bold tracking-wider text-outline uppercase">
          Metadata Configuration
        </h3>

        <div className="grid grid-cols-1 gap-4 text-xs md:grid-cols-2">
          {/* Title */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-on-surface">Page Title</label>
              <span
                className={`font-mono text-[11px] ${
                  titleStatus.isOptimal
                    ? 'text-emerald-500'
                    : titleStatus.isTooLong
                      ? 'text-red-500'
                      : 'text-outline'
                }`}
              >
                {titleStatus.len}/60 chars
              </span>
            </div>
            <input
              type="text"
              value={config.title}
              onChange={(e) => setConfig({ ...config, title: e.target.value })}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-on-surface"
            />
          </div>

          {/* Canonical URL */}
          <div className="space-y-1">
            <label className="font-semibold text-on-surface">Canonical URL</label>
            <input
              type="url"
              value={config.url}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-on-surface"
            />
          </div>

          {/* Description */}
          <div className="space-y-1 md:col-span-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-on-surface">Meta Description</label>
              <span
                className={`font-mono text-[11px] ${
                  descStatus.isOptimal
                    ? 'text-emerald-500'
                    : descStatus.isTooLong
                      ? 'text-red-500'
                      : 'text-outline'
                }`}
              >
                {descStatus.len}/160 chars
              </span>
            </div>
            <textarea
              rows={2}
              value={config.description}
              onChange={(e) => setConfig({ ...config, description: e.target.value })}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-on-surface"
            />
          </div>

          {/* Image URL */}
          <div className="space-y-1">
            <label className="font-semibold text-on-surface">OG Image URL (1200x630)</label>
            <input
              type="url"
              value={config.imageUrl}
              onChange={(e) => setConfig({ ...config, imageUrl: e.target.value })}
              className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-on-surface"
            />
          </div>

          {/* Site Name & Twitter Handle */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="font-semibold text-on-surface">Site Name</label>
              <input
                type="text"
                value={config.siteName}
                onChange={(e) => setConfig({ ...config, siteName: e.target.value })}
                className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-on-surface"
              />
            </div>
            <div className="space-y-1">
              <label className="font-semibold text-on-surface">Twitter @Handle</label>
              <input
                type="text"
                value={config.twitterHandle}
                onChange={(e) => setConfig({ ...config, twitterHandle: e.target.value })}
                className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 text-on-surface"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Social Previews Stage */}
      <SocialPreviews config={config} />

      {/* Generated HTML Tags */}
      <div className="space-y-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            <span className="text-xs font-bold tracking-wider text-outline uppercase">
              Generated HTML Meta Tags
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-opacity hover:opacity-90"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Copied HTML!' : 'Copy Meta Tags'}</span>
          </button>
        </div>

        <pre className="max-h-64 overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs text-on-surface">
          <code>{metaHtml}</code>
        </pre>
      </div>
    </div>
  );
};

export default MetaTagPreviewTool;
