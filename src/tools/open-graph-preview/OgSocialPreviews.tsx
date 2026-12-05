import React, { useState } from 'react';
import { Globe, Share2, ExternalLink, Sparkles } from 'lucide-react';
import { MetaTagsConfig, SocialPreviewPlatform } from './types';

interface OgSocialPreviewsProps {
  config: MetaTagsConfig;
}

export const OgSocialPreviews: React.FC<OgSocialPreviewsProps> = ({ config }) => {
  const [platform, setPlatform] = useState<SocialPreviewPlatform>('twitter');

  const getHostname = (urlStr: string) => {
    try {
      if (!urlStr) return 'example.com';
      const parsed = new URL(urlStr.startsWith('http') ? urlStr : `https://${urlStr}`);
      return parsed.hostname;
    } catch {
      return 'example.com';
    }
  };

  const domain = getHostname(config.url);
  const fallbackImg =
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&h=630&fit=crop';
  const displayImage = config.image || fallbackImg;

  const platforms: { id: SocialPreviewPlatform; label: string }[] = [
    { id: 'twitter', label: 'Twitter / X' },
    { id: 'google', label: 'Google SERP' },
    { id: 'facebook', label: 'Facebook' },
    { id: 'linkedin', label: 'LinkedIn' },
    { id: 'discord', label: 'Discord' },
    { id: 'slack', label: 'Slack' },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-5">
      {/* Platform Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/40 pb-2">
        <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-on-surface uppercase">
          <Share2 className="h-3.5 w-3.5 text-primary" />
          <span>Social Platform Preview</span>
        </div>

        <div className="flex flex-wrap gap-1">
          {platforms.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlatform(p.id)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                platform === p.id
                  ? 'border-primary bg-primary text-white shadow-xs'
                  : 'border-outline-variant/60 bg-surface-container text-outline hover:text-on-surface'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mockup Canvas */}
      <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-outline-variant/50 bg-surface-container p-4 sm:p-6">
        {/* Google SERP */}
        {platform === 'google' && (
          <div className="w-full max-w-xl space-y-1 rounded-xl border border-zinc-200 bg-white p-4 text-left font-sans shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex h-4 w-4 items-center justify-center rounded-full bg-zinc-200 text-[10px] dark:bg-zinc-700">
                <Globe className="h-3 w-3 text-zinc-500" />
              </div>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                {config.siteName || domain}
              </span>
              <span className="text-[11px] text-zinc-400">https://{domain} › ...</span>
            </div>
            <h3 className="cursor-pointer truncate text-base font-medium text-blue-700 hover:underline sm:text-lg dark:text-blue-400">
              {config.title || 'Page Title'}
            </h3>
            <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600 sm:text-sm dark:text-zinc-400">
              {config.description ||
                'Page description previewing how it will be displayed on Google Search engine results pages.'}
            </p>
          </div>
        )}

        {/* Twitter / X */}
        {platform === 'twitter' && (
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white text-left font-sans shadow-xs dark:border-zinc-800 dark:bg-black">
            {config.twitterCard === 'summary_large_image' ? (
              <div>
                <div className="relative aspect-16/9 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                  <img
                    src={displayImage}
                    alt="Twitter Preview"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = fallbackImg;
                    }}
                  />
                  <div className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 font-mono text-[11px] text-white backdrop-blur-xs">
                    {domain}
                  </div>
                </div>
                <div className="space-y-1 p-3.5">
                  <h4 className="truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {config.title || 'Page Title'}
                  </h4>
                  <p className="line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
                    {config.description || 'Page description snippet for Twitter / X summary card.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-3">
                <img
                  src={displayImage}
                  alt="Thumbnail"
                  className="h-20 w-20 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 space-y-0.5">
                  <span className="text-[11px] text-zinc-500 uppercase">{domain}</span>
                  <h4 className="truncate text-xs font-bold text-zinc-900 sm:text-sm dark:text-zinc-100">
                    {config.title || 'Page Title'}
                  </h4>
                  <p className="line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
                    {config.description}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Facebook */}
        {platform === 'facebook' && (
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white text-left font-sans shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="aspect-1.91/1 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
              <img
                src={displayImage}
                alt="Facebook Preview"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-1 bg-zinc-50 p-3.5 dark:bg-zinc-950">
              <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                {domain}
              </span>
              <h4 className="line-clamp-1 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {config.title || 'Page Title'}
              </h4>
              <p className="line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                {config.description}
              </p>
            </div>
          </div>
        )}

        {/* LinkedIn */}
        {platform === 'linkedin' && (
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white text-left font-sans shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <div className="aspect-1.91/1 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
              <img
                src={displayImage}
                alt="LinkedIn Preview"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-1 border-t border-zinc-100 p-3.5 dark:border-zinc-800">
              <h4 className="line-clamp-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {config.title || 'Page Title'}
              </h4>
              <span className="flex items-center gap-1 text-xs text-zinc-500">
                <span>{domain}</span>
                <ExternalLink className="h-3 w-3 opacity-60" />
              </span>
            </div>
          </div>
        )}

        {/* Discord */}
        {platform === 'discord' && (
          <div className="w-full max-w-lg space-y-2 rounded-lg border-l-4 border-indigo-500 bg-[#2b2d31] p-4 text-left font-sans text-zinc-200 shadow-md">
            <span className="text-[11px] font-medium text-zinc-400">
              {config.siteName || domain}
            </span>
            <h4 className="cursor-pointer text-sm font-bold text-[#00a8fc] hover:underline">
              {config.title || 'Page Title'}
            </h4>
            <p className="line-clamp-3 text-xs leading-relaxed text-zinc-300">
              {config.description}
            </p>
            <div className="mt-2 max-h-52 w-full overflow-hidden rounded-lg">
              <img src={displayImage} alt="Discord Embed" className="h-full w-full object-cover" />
            </div>
          </div>
        )}

        {/* Slack */}
        {platform === 'slack' && (
          <div className="w-full max-w-lg space-y-1.5 rounded-lg border-l-4 border-amber-500 bg-white p-3.5 text-left font-sans text-zinc-800 shadow-xs dark:bg-zinc-900 dark:text-zinc-200">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <Sparkles className="h-3 w-3 text-amber-500" />
              <span className="font-bold">{config.siteName || domain}</span>
            </div>
            <h4 className="cursor-pointer text-sm font-bold text-blue-600 hover:underline dark:text-blue-400">
              {config.title || 'Page Title'}
            </h4>
            <p className="line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
              {config.description}
            </p>
            <div className="mt-2 h-24 w-36 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800">
              <img
                src={displayImage}
                alt="Slack Thumbnail"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
