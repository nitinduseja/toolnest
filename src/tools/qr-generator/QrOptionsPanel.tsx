import React from 'react';
import type { QrErrorCorrectionLevel } from './qrLogic';

interface QrOptionsPanelProps {
  size: number;
  setSize: (val: number) => void;
  margin: number;
  setMargin: (val: number) => void;
  ecc: QrErrorCorrectionLevel;
  setEcc: (val: QrErrorCorrectionLevel) => void;
  darkColor: string;
  setDarkColor: (val: string) => void;
  lightColor: string;
  setLightColor: (val: string) => void;
}

export const QrOptionsPanel: React.FC<QrOptionsPanelProps> = ({
  size,
  setSize,
  margin,
  setMargin,
  ecc,
  setEcc,
  darkColor,
  setDarkColor,
  lightColor,
  setLightColor,
}) => {
  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <h3 className="text-xs font-semibold tracking-wider text-outline uppercase">
        Options &amp; Dimensions
      </h3>

      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-on-surface-variant">Pixel Size ({size}px)</label>
          <select
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            className="h-9 w-full rounded-lg border border-outline-variant bg-surface px-3 text-xs text-on-surface focus:outline-none"
          >
            <option value={200}>200 x 200 px</option>
            <option value={300}>300 x 300 px</option>
            <option value={400}>400 x 400 px</option>
            <option value={600}>600 x 600 px (HD)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-on-surface-variant">Quiet Zone Margin ({margin})</label>
          <select
            value={margin}
            onChange={(e) => setMargin(Number(e.target.value))}
            className="h-9 w-full rounded-lg border border-outline-variant bg-surface px-3 text-xs text-on-surface focus:outline-none"
          >
            <option value={1}>Compact (1 module)</option>
            <option value={2}>Standard (2 modules)</option>
            <option value={4}>Generous (4 modules)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-on-surface-variant">Error Correction ({ecc})</label>
          <select
            value={ecc}
            onChange={(e) => setEcc(e.target.value as QrErrorCorrectionLevel)}
            className="h-9 w-full rounded-lg border border-outline-variant bg-surface px-3 text-xs text-on-surface focus:outline-none"
          >
            <option value="L">L (~7% damage recovery)</option>
            <option value="M">M (~15% recovery, default)</option>
            <option value="Q">Q (~25% damage recovery)</option>
            <option value="H">H (~30% damage recovery)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
        <div className="flex items-center gap-3">
          <label className="text-xs text-on-surface-variant">QR Foreground:</label>
          <input
            type="color"
            value={darkColor}
            onChange={(e) => setDarkColor(e.target.value)}
            className="h-8 w-8 cursor-pointer rounded border border-outline-variant"
          />
          <span className="font-mono text-xs">{darkColor}</span>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs text-on-surface-variant">Background:</label>
          <input
            type="color"
            value={lightColor}
            onChange={(e) => setLightColor(e.target.value)}
            className="h-8 w-8 cursor-pointer rounded border border-outline-variant"
          />
          <span className="font-mono text-xs">{lightColor}</span>
        </div>
      </div>
    </div>
  );
};
