import React, { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  Trash2,
  Download,
  Code,
  Eye,
  Columns2,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';
import { calculateMarkdownStats, renderMarkdownToHtml, getSampleMarkdown } from './markdownLogic';
import { copyToClipboard } from '@/lib/clipboard';
import { downloadFile } from '@/lib/downloads';
import { CrossToolHandoffButton } from '@/components/molecules/CrossToolHandoffButton';
import { useToolHandoff } from '@/lib/handoff/crossToolHandoff';

const HANDOFF_TARGETS = [
  {
    toolId: 'markdown-exporter',
    label: 'Export Printable Document',
    description: 'Typeset to PDF or printable HTML document',
  },
  {
    toolId: 'markdown-table',
    label: 'Edit in Table Generator',
    description: 'Generate or edit Markdown tables',
  },
];

export const MarkdownPreviewerTool: React.FC = () => {
  const [markdown, setMarkdown] = useState<string>(getSampleMarkdown());
  const [activeTab, setActiveTab] = useState<'split' | 'edit' | 'preview'>('split');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useToolHandoff('markdown-previewer', (payload) => {
    if (payload) {
      setMarkdown(payload);
    }
  });

  const stats = useMemo(() => calculateMarkdownStats(markdown), [markdown]);
  const renderedHtml = useMemo(() => renderMarkdownToHtml(markdown), [markdown]);

  const handleCopy = async (content: string, key: string) => {
    if (!content) return;
    const ok = await copyToClipboard(content);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const handleDownloadMd = () => {
    if (!markdown) return;
    downloadFile(markdown, {
      filename: 'document.md',
      mimeType: 'text/markdown;charset=utf-8',
    });
  };

  return (
    <div className="space-y-4">
      {/* Privacy Notice & Stats Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs text-on-surface-variant">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 shrink-0 text-primary" />
          <span>
            <strong>Local In-Memory Rendering:</strong> Your markdown is rendered directly inside
            your browser. Zero external APIs or data transmission.
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] text-outline">
          <span>{stats.words} words</span>
          <span>•</span>
          <span>{stats.characters} chars</span>
          <span>•</span>
          <span>{stats.lines} lines</span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {stats.readingTimeMinutes} min read
          </span>
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-2.5">
        <div className="flex items-center gap-2">
          {/* View Mode Switcher */}
          <div className="flex rounded-lg border border-outline-variant/40 bg-surface-container p-0.5">
            <button
              type="button"
              onClick={() => setActiveTab('split')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                activeTab === 'split'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Split</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                activeTab === 'edit'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Code className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                activeTab === 'preview'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMarkdown(getSampleMarkdown())}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>Sample</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <CrossToolHandoffButton
            sourceToolId="markdown-previewer"
            targets={HANDOFF_TARGETS}
            getData={() => markdown}
            disabled={!markdown}
          />
          <button
            type="button"
            onClick={() => handleCopy(markdown, 'markdown')}
            disabled={!markdown}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
          >
            {copiedKey === 'markdown' ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copiedKey === 'markdown' ? 'Copied' : 'Copy MD'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy(renderedHtml, 'html')}
            disabled={!renderedHtml}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
          >
            {copiedKey === 'html' ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Code className="h-3.5 w-3.5" />
            )}
            <span>{copiedKey === 'html' ? 'Copied' : 'Copy HTML'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadMd}
            disabled={!markdown}
            className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40"
            title="Download .md file"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>

          <button
            type="button"
            onClick={() => setMarkdown('')}
            disabled={!markdown}
            className="rounded-lg p-1.5 text-outline transition-colors hover:bg-surface-container hover:text-red-400 disabled:opacity-40"
            title="Clear Markdown"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Editor & Preview Split Panes */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Editor Pane */}
        {(activeTab === 'split' || activeTab === 'edit') && (
          <div className={`space-y-2 ${activeTab === 'edit' ? 'lg:col-span-2' : ''}`}>
            <label className="block px-1 text-xs font-semibold tracking-wider text-outline uppercase">
              Markdown Source
            </label>
            <textarea
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              placeholder="Type or paste Markdown here..."
              className="h-[520px] w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none"
            />
          </div>
        )}

        {/* Live Preview Pane */}
        {(activeTab === 'split' || activeTab === 'preview') && (
          <div className={`space-y-2 ${activeTab === 'preview' ? 'lg:col-span-2' : ''}`}>
            <label className="block px-1 text-xs font-semibold tracking-wider text-outline uppercase">
              Rendered Preview
            </label>
            <div
              className="markdown-preview h-[520px] w-full overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-5"
              dangerouslySetInnerHTML={{
                __html:
                  renderedHtml ||
                  '<p class="text-outline italic">Live preview will appear here...</p>',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkdownPreviewerTool;
