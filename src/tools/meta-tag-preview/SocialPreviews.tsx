import React, { useState } from 'react';
import { Globe, MessageSquare, Share2, Search } from 'lucide-react';
import { MetaTagConfig, SocialPlatform } from './types';
import { extractHostname } from './metaLogic';

interface SocialPreviewsProps {
  config: MetaTagConfig;
}

export const SocialPreviews: React.FC<SocialPreviewsProps> = ({ config }) => {
  const [platform, setPlatform] = useState<SocialPlatform>('google');
  const domain = extractHostname(config.url);

  return (
    <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4">
      {/* Platform Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold tracking-wider text-outline uppercase">
          Live Social Preview
        </span>

        <div className="flex items-center gap-1 rounded-xl border border-outline-variant/60 bg-surface p-1">
          <button
            type="button"
            onClick={() => setPlatform('google')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
              platform === 'google'
                ? 'bg-primary-container font-semibold text-on-primary-container'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Google</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform('twitter')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
              platform === 'twitter'
                ? 'bg-primary-container font-semibold text-on-primary-container'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Twitter / X</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform('linkedin')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
              platform === 'linkedin'
                ? 'bg-primary-container font-semibold text-on-primary-container'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>LinkedIn</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform('discord')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${
              platform === 'discord'
                ? 'bg-primary-container font-semibold text-on-primary-container'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Discord</span>
          </button>
        </div>
      </div>

      {/* Preview Card Stage */}
      <div className="flex min-h-64 items-center justify-center rounded-xl border border-outline-variant/60 bg-surface-container-lowest p-4 sm:p-6">
        {/* Google Preview */}
        {platform === 'google' && (
          <div className="w-full max-w-lg space-y-1 rounded-xl border border-outline-variant/40 bg-surface p-4 text-left shadow-xs">
            <div className="flex items-center gap-1.5 text-[12px] text-outline">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-[9px] font-bold text-primary">
                G
              </span>
              <span className="truncate">{domain}</span>
              <span>›</span>
              <span className="truncate text-outline/80">
                {config.url.replace(/^https?:\/\/[^/]+/, '') || 'home'}
              </span>
            </div>
            <h4 className="line-clamp-1 cursor-pointer text-base font-medium text-blue-600 hover:underline dark:text-blue-400">
              {config.title || 'Page Title'}
            </h4>
            <p className="line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
              {config.description ||
                'Provide a meta description to see how it renders on Google SERP results.'}
            </p>
          </div>
        )}

        {/* Twitter Card */}
        {platform === 'twitter' && (
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface shadow-xs">
            <div className="relative flex h-44 items-center justify-center overflow-hidden bg-surface-container-high">
              {config.imageUrl ? (
                <img
                  src={config.imageUrl}
                  alt={config.title}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-xs font-medium text-outline">No Image URL</span>
              )}
            </div>
            <div className="space-y-1 p-3.5">
              <span className="block text-[11px] text-outline">{domain}</span>
              <h4 className="line-clamp-1 text-sm font-bold text-on-surface">{config.title}</h4>
              <p className="line-clamp-2 text-xs text-on-surface-variant">{config.description}</p>
            </div>
          </div>
        )}

        {/* LinkedIn Preview */}
        {platform === 'linkedin' && (
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-outline-variant/60 bg-surface shadow-xs">
            <div className="relative flex h-44 items-center justify-center overflow-hidden bg-surface-container-high">
              {config.imageUrl ? (
                <img
                  src={config.imageUrl}
                  alt={config.title}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                <span className="text-xs font-medium text-outline">No Image URL</span>
              )}
            </div>
            <div className="space-y-1 p-3.5">
              <h4 className="line-clamp-1 text-sm font-semibold text-on-surface">{config.title}</h4>
              <span className="block text-[11px] text-outline">{domain}</span>
            </div>
          </div>
        )}

        {/* Discord Embed */}
        {platform === 'discord' && (
          <div
            className="w-full max-w-md space-y-2 rounded-lg border-l-4 bg-[#2f3136] p-3.5 text-white shadow-md"
            style={{ borderLeftColor: config.themeColor || '#5865F2' }}
          >
            <span className="block text-[11px] font-semibold text-gray-400">
              {config.siteName || 'Site Name'}
            </span>
            <h4 className="line-clamp-1 cursor-pointer text-sm font-bold text-blue-400 hover:underline">
              {config.title}
            </h4>
            <p className="line-clamp-3 text-xs leading-relaxed text-gray-300">
              {config.description}
            </p>
            {config.imageUrl && (
              <div className="mt-2 h-36 overflow-hidden rounded-md bg-black/20">
                <img
                  src={config.imageUrl}
                  alt={config.title}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
