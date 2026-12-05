import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Sliders, Check, Copy } from 'lucide-react';
import { ExtractedColor } from './types';
import { quantizePixels } from './paletteLogic';

interface ImagePaletteExtractorProps {
  colors: ExtractedColor[];
  onColorsExtracted: (colors: ExtractedColor[]) => void;
}

const SAMPLE_PRESETS = [
  {
    name: 'Sunset Glow',
    gradient: 'from-amber-500 via-rose-500 to-indigo-900',
    colors: [
      { r: 245, g: 158, b: 11 },
      { r: 244, g: 63, b: 94 },
      { r: 49, g: 46, b: 129 },
      { r: 251, g: 191, b: 36 },
      { r: 159, g: 18, b: 57 },
      { r: 30, g: 27, b: 75 },
    ],
  },
  {
    name: 'Deep Forest',
    gradient: 'from-emerald-700 via-teal-800 to-slate-900',
    colors: [
      { r: 4, g: 120, b: 87 },
      { r: 17, g: 94, b: 89 },
      { r: 15, g: 23, b: 42 },
      { r: 52, g: 211, b: 153 },
      { r: 20, g: 184, b: 166 },
      { r: 2, g: 44, b: 34 },
    ],
  },
  {
    name: 'Cyberpunk Neon',
    gradient: 'from-fuchsia-600 via-purple-600 to-cyan-400',
    colors: [
      { r: 192, g: 38, b: 211 },
      { r: 147, g: 51, b: 234 },
      { r: 34, g: 211, b: 238 },
      { r: 236, g: 72, b: 153 },
      { r: 59, g: 130, b: 246 },
      { r: 15, g: 10, b: 40 },
    ],
  },
];

export const ImagePaletteExtractor: React.FC<ImagePaletteExtractorProps> = ({
  colors,
  onColorsExtracted,
}) => {
  const [paletteSize, setPaletteSize] = useState<number>(6);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPreviewUrl(dataUrl);
      extractColorsFromDataUrl(dataUrl, paletteSize);
    };
    reader.readAsDataURL(file);
  };

  const extractColorsFromDataUrl = (dataUrl: string, count: number) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const maxDim = 300;
      let width = img.width;
      let height = img.height;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      const imgData = ctx.getImageData(0, 0, width, height);
      const extracted = quantizePixels(imgData.data, count);
      onColorsExtracted(extracted);
    };
    img.src = dataUrl;
  };

  const handleApplySample = (sample: (typeof SAMPLE_PRESETS)[0]) => {
    setPreviewUrl(null);
    const mockPixels: number[] = [];
    sample.colors.forEach((c) => {
      for (let i = 0; i < 200; i++) {
        mockPixels.push(c.r, c.g, c.b, 255);
      }
    });
    const extracted = quantizePixels(new Uint8ClampedArray(mockPixels), paletteSize);
    onColorsExtracted(extracted);
  };

  const handleCopy = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Upload Zone & Sample Strips */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => e.target.files?.[0] && processImageFile(e.target.files[0])}
            accept="image/*"
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.[0]) processImageFile(e.dataTransfer.files[0]);
            }}
            className="flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-outline-variant/80 bg-surface-container-low p-6 text-center transition-all hover:border-primary/60 hover:bg-surface-container"
          >
            {previewUrl ? (
              <div className="flex items-center gap-4">
                <img
                  src={previewUrl}
                  alt="Extracted source"
                  className="h-20 w-20 rounded-xl border border-outline-variant object-cover shadow-xs"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-on-surface">Image loaded successfully</p>
                  <p className="mt-0.5 text-[11px] text-outline">
                    Click or drag another image to replace
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-2 rounded-full bg-primary/10 p-3 text-primary">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="text-xs font-bold text-on-surface">Upload or drag an image here</p>
                <p className="mt-1 text-[11px] text-outline">
                  PNG, JPG, WebP, or SVG (100% processed locally in browser)
                </p>
              </>
            )}
          </div>
        </div>

        {/* Sample Palette Cards */}
        <div className="flex flex-col justify-between rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4">
          <div>
            <span className="mb-2 flex items-center gap-1.5 text-xs font-bold text-on-surface">
              <ImageIcon className="h-3.5 w-3.5 text-primary" /> Or Try a Sample Palette
            </span>
            <div className="space-y-2">
              {SAMPLE_PRESETS.map((sample) => (
                <button
                  key={sample.name}
                  type="button"
                  onClick={() => handleApplySample(sample)}
                  className="flex w-full items-center justify-between rounded-xl border border-outline-variant/40 bg-surface p-2 text-left transition-all hover:border-primary/40"
                >
                  <span className="text-xs font-semibold text-on-surface">{sample.name}</span>
                  <div
                    className={`h-4 w-14 rounded-full bg-gradient-to-r ${sample.gradient} shadow-2xs`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-outline-variant/40 pt-3 text-xs">
            <span className="flex items-center gap-1 text-[11px] text-outline">
              <Sliders className="h-3 w-3" /> Palette Size:
            </span>
            <div className="flex gap-1">
              {[4, 6, 8].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    setPaletteSize(size);
                    if (previewUrl) extractColorsFromDataUrl(previewUrl, size);
                  }}
                  className={`rounded px-2 py-0.5 font-mono text-[11px] font-bold transition-all ${
                    paletteSize === size
                      ? 'bg-primary text-white shadow-2xs'
                      : 'border border-outline-variant/50 bg-surface text-on-surface-variant'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Extracted Swatches Grid */}
      {colors.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map((c) => (
            <div
              key={c.hex}
              onClick={() => handleCopy(c.hex)}
              className="group cursor-pointer overflow-hidden rounded-2xl border border-outline-variant/60 bg-surface shadow-xs transition-all hover:shadow-md"
            >
              <div
                className="relative flex h-24 items-end p-2 transition-transform group-hover:scale-[1.02] sm:h-28"
                style={{ backgroundColor: c.hex }}
              >
                <span className="rounded-md bg-black/40 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white backdrop-blur-xs">
                  {c.percentage}%
                </span>
                <button
                  type="button"
                  className="absolute top-2 right-2 rounded-md bg-black/40 p-1 text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100"
                  title="Copy Hex"
                >
                  {copiedHex === c.hex ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </div>

              <div className="space-y-1.5 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-on-surface uppercase">
                    {c.hex}
                  </span>
                  <span
                    className={`py-0.2 rounded px-1.5 text-[9px] font-bold ${
                      c.passAAA
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : c.passAA
                          ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {c.passAAA ? 'AAA' : c.passAA ? 'AA' : 'Low'}
                  </span>
                </div>
                <div className="flex justify-between font-mono text-[10px] text-outline">
                  <span>
                    RGB({c.rgb.r}, {c.rgb.g}, {c.rgb.b})
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
