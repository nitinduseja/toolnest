import React, { useState, useMemo } from 'react';
import {
  Globe,
  Copy,
  Check,
  RotateCcw,
  ExternalLink,
  Link as LinkIcon,
  AlertCircle,
} from 'lucide-react';
import {
  parseUrlString,
  buildUrlString,
  getSampleUrls,
  QueryParamItem,
  SampleUrl,
} from './urlLogic';
import { UrlComponentsCard } from './UrlComponentsCard';
import { QueryParamsTable } from './QueryParamsTable';
import { copyToClipboard } from '@/lib/clipboard';

const SAMPLES = getSampleUrls();

export const UrlParserTool: React.FC = () => {
  const [rawInput, setRawInput] = useState<string>(SAMPLES[0].url);
  const [activeSample, setActiveSample] = useState<string | null>(SAMPLES[0].label);
  const [editedParams, setEditedParams] = useState<{
    raw: string;
    params: QueryParamItem[];
  } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [isDecodedView, setIsDecodedView] = useState<boolean>(false);

  const parsed = useMemo(() => parseUrlString(rawInput), [rawInput]);

  const params = useMemo(() => {
    if (editedParams && editedParams.raw === rawInput) return editedParams.params;
    return parsed.isValid ? parsed.params : [];
  }, [editedParams, rawInput, parsed.isValid, parsed.params]);

  const reconstructedUrl = useMemo(() => {
    if (!parsed.isValid) return rawInput;
    return buildUrlString(rawInput, params);
  }, [rawInput, params, parsed.isValid]);

  const displayReconstructed = useMemo(() => {
    if (!isDecodedView) return reconstructedUrl;
    try {
      return decodeURI(reconstructedUrl);
    } catch {
      return reconstructedUrl;
    }
  }, [reconstructedUrl, isDecodedView]);

  const handleSelectSample = (sample: SampleUrl) => {
    setActiveSample(sample.label);
    setRawInput(sample.url);
  };

  const handleRawInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setActiveSample(null);
    setRawInput(e.target.value);
  };

  const handleParamsChange = (newParams: QueryParamItem[]) => {
    setActiveSample(null);
    setEditedParams({ raw: rawInput, params: newParams });
  };

  const handleReset = () => {
    handleSelectSample(SAMPLES[0]);
  };

  const handleCopyReconstructed = async () => {
    if (!reconstructedUrl) return;
    const ok = await copyToClipboard(reconstructedUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Notice Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>Client-Side URL Inspector:</strong> Parses, modifies, and validates URLs and
            query arguments in-browser. Zero server tracking.
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Preset Samples */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold tracking-wider text-outline uppercase">
          Samples:
        </span>
        {SAMPLES.map((sample) => {
          const isActive = activeSample === sample.label;
          return (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleSelectSample(sample)}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                isActive
                  ? 'border border-primary bg-primary font-semibold text-on-primary shadow-xs'
                  : 'border border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container'
              }`}
            >
              {sample.label}
            </button>
          );
        })}
      </div>

      {/* URL Input Bar */}
      <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-container-low p-4">
        <label
          htmlFor="raw-url-input"
          className="block text-xs font-semibold tracking-wider text-outline uppercase"
        >
          Raw Target URL
        </label>
        <div className="relative">
          <input
            id="raw-url-input"
            type="text"
            value={rawInput}
            onChange={handleRawInputChange}
            placeholder="Paste URL here (e.g., https://example.com/api?search=test)..."
            className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest py-2.5 pr-10 pl-3 font-mono text-xs text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:outline-hidden"
          />
        </div>
        {!parsed.isValid && rawInput.trim() && (
          <div className="flex items-center gap-1.5 text-xs text-error">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{parsed.errorMessage || 'Invalid URL format'}</span>
          </div>
        )}
      </div>

      {/* Live Reconstructed URL Banner */}
      <div className="space-y-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold tracking-wider text-outline uppercase">
            <LinkIcon className="h-4 w-4 text-primary" />
            <span>Live Synchronized URL</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
              <button
                type="button"
                onClick={() => setIsDecodedView(false)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  !isDecodedView
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Encoded
              </button>
              <button
                type="button"
                onClick={() => setIsDecodedView(true)}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  isDecodedView
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Decoded
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopyReconstructed}
              disabled={!reconstructedUrl}
              className="flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-40"
            >
              {copiedUrl ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
            </button>

            {reconstructedUrl && (
              <a
                href={reconstructedUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open in new tab"
                className="rounded-lg bg-surface-container p-1.5 text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-3.5 font-mono text-xs break-all text-on-surface select-all">
          {displayReconstructed || 'No valid URL constructed.'}
        </div>
      </div>

      {/* Grid: Components Card & Query Params Table */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <UrlComponentsCard parsed={parsed} />
        </div>
        <div className="lg:col-span-7">
          <QueryParamsTable params={params} onChange={handleParamsChange} />
        </div>
      </div>
    </div>
  );
};

export default UrlParserTool;
