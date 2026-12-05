import React, { useState } from 'react';
import { Palette, Image as ImageIcon, Sparkles, Download } from 'lucide-react';
import { ExtractedColor } from './types';
import { ImagePaletteExtractor } from './ImagePaletteExtractor';
import { HarmonicPaletteGenerator } from './HarmonicPaletteGenerator';
import { PaletteExportModal } from './PaletteExportModal';

export const ColorPaletteTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'image' | 'harmony'>('image');
  const [extractedColors, setExtractedColors] = useState<ExtractedColor[]>([]);
  const [harmonicHexes, setHarmonicHexes] = useState<string[]>([]);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const currentColors =
    activeTab === 'image'
      ? extractedColors.map((c) => c.hex)
      : harmonicHexes.length > 0
        ? harmonicHexes
        : ['#635bff', '#10b981', '#f59e0b'];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">Color Palette & Contrast Studio</h2>
            <p className="mt-0.5 text-xs text-outline">
              Extract dominant palettes from images, generate harmonic color schemes, and test WCAG
              contrast.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="flex rounded-xl border border-outline-variant/50 bg-surface-container p-1">
            <button
              type="button"
              onClick={() => setActiveTab('image')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'image'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Image</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('harmony')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'harmony'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Harmonies</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsExportOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-outline-variant/80 px-3.5 py-1.5 text-xs font-bold text-on-surface transition-all hover:bg-surface-container"
            title="Export Palette"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            <span className="xs:inline hidden">Export</span>
          </button>
        </div>
      </div>

      {/* Main Tab Views */}
      {activeTab === 'image' ? (
        <ImagePaletteExtractor
          colors={extractedColors}
          onColorsExtracted={(c) => setExtractedColors(c)}
        />
      ) : (
        <HarmonicPaletteGenerator onColorsGenerated={(h) => setHarmonicHexes(h)} />
      )}

      {/* Export Modal */}
      <PaletteExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        colors={currentColors}
      />
    </div>
  );
};

export default ColorPaletteTool;
