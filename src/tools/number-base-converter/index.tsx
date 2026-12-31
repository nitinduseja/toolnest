import React, { useState, useMemo } from 'react';
import { Binary, Calculator, Copy, Check, AlertTriangle, Trash2, Sparkles } from 'lucide-react';
import { BitWidth, NumberBaseMode } from './types';
import { COMMON_BASES, buildRepresentations, parseInBase, toggleBit } from './numberBaseLogic';
import { BitVisualizer } from './BitVisualizer';
import { BitwiseCalculatorView } from './BitwiseCalculatorView';
import { copyToClipboard } from '@/lib/clipboard';

const SAMPLE_VALUE = '255';
const BIT_WIDTHS: BitWidth[] = [8, 16, 32, 64];

export const NumberBaseConverterTool: React.FC = () => {
  const [mode, setMode] = useState<NumberBaseMode>('converter');
  const [input, setInput] = useState<string>(SAMPLE_VALUE);
  const [sourceBase, setSourceBase] = useState<number>(10);
  const [customBase, setCustomBase] = useState<number>(32);
  const [bitWidth, setBitWidth] = useState<BitWidth>(8);
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const parsed = useMemo(() => parseInBase(input, sourceBase), [input, sourceBase]);

  const reps = useMemo(() => {
    if (!parsed.valid || parsed.value === undefined) return null;
    return buildRepresentations(parsed.value, { bitWidth, customBase, uppercase });
  }, [parsed, bitWidth, customBase, uppercase]);

  const handleCopy = async (key: string, text: string) => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const handleToggleBit = (bitIndex: number) => {
    const baseVal = parsed.valid && parsed.value !== undefined ? parsed.value : 0n;
    const flipped = toggleBit(baseVal, bitIndex, bitWidth);
    const nextText = flipped.toString(sourceBase);
    setInput(uppercase ? nextText.toUpperCase() : nextText);
  };

  const baseCards = reps
    ? [
        { key: 'bin', label: 'Binary (Base 2)', value: reps.binaryGrouped, copyValue: reps.binary },
        { key: 'oct', label: 'Octal (Base 8)', value: reps.octal, copyValue: reps.octal },
        { key: 'dec', label: 'Decimal (Base 10)', value: reps.decimal, copyValue: reps.decimal },
        { key: 'hex', label: 'Hexadecimal (Base 16)', value: `0x${reps.hex}`, copyValue: reps.hex },
        {
          key: 'custom',
          label: `Custom (Base ${customBase})`,
          value: reps.custom,
          copyValue: reps.custom,
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-12">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3">
        <div className="flex items-center gap-1 rounded-xl border border-outline-variant/60 bg-surface-container p-1">
          <button
            type="button"
            onClick={() => setMode('converter')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'converter'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Binary className="h-3.5 w-3.5" />
            <span>Base Converter</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('bitwise')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'bitwise'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            <span>Bitwise Calculator</span>
          </button>
        </div>

        {mode === 'converter' && (
          <label className="flex cursor-pointer items-center gap-1.5 text-xs text-on-surface select-none">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="rounded border-outline-variant text-primary focus:ring-primary"
            />
            <span>Uppercase Hex / Alpha</span>
          </label>
        )}
      </div>

      {mode === 'bitwise' ? (
        <BitwiseCalculatorView />
      ) : (
        <div className="space-y-4">
          {/* Input Panel */}
          <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {COMMON_BASES.map((b) => (
                  <button
                    key={b.base}
                    type="button"
                    onClick={() => setSourceBase(b.base)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      sourceBase === b.base
                        ? 'bg-primary-container text-on-primary-container shadow-xs'
                        : 'border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    {b.short} ({b.base})
                  </button>
                ))}
                <label className="ml-1 flex items-center gap-1.5 text-xs text-outline">
                  <span>Custom:</span>
                  <input
                    aria-label="Source Base"
                    type="number"
                    min={2}
                    max={36}
                    value={sourceBase}
                    onChange={(e) => setSourceBase(Number(e.target.value))}
                    className="w-16 rounded-lg border border-outline-variant bg-surface px-2 py-1 font-mono text-xs text-on-surface focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSourceBase(10);
                    setInput('42026');
                  }}
                  className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-xs font-medium text-on-surface hover:bg-surface-container-high"
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
                  <span>Sample</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInput('')}
                  title="Clear input"
                  className="rounded-lg p-1 text-outline hover:bg-surface-container hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <input
              aria-label="Number Input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Enter a base-${sourceBase} number (supports 0b, 0o, 0x prefixes and _ separators)...`}
              className="w-full rounded-xl border border-outline-variant bg-surface px-4 py-3 font-mono text-base font-semibold text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-outline">Register width:</span>
                {BIT_WIDTHS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setBitWidth(w)}
                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                      bitWidth === w
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {w}-bit
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-1.5 text-outline">
                <span>Target custom base:</span>
                <input
                  aria-label="Custom Target Base"
                  type="number"
                  min={2}
                  max={36}
                  value={customBase}
                  onChange={(e) =>
                    setCustomBase(Math.min(36, Math.max(2, Number(e.target.value) || 2)))
                  }
                  className="w-16 rounded-lg border border-outline-variant bg-surface px-2 py-0.5 font-mono text-xs text-on-surface focus:outline-none"
                />
              </label>
            </div>
          </div>

          {!parsed.valid && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{parsed.error}</span>
            </div>
          )}

          {reps && parsed.value !== undefined && (
            <>
              {/* Converted Base Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {baseCards.map((card) => (
                  <div
                    key={card.key}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-wider text-outline uppercase">
                        {card.label}
                      </span>
                      <button
                        type="button"
                        aria-label={`Copy ${card.label}`}
                        onClick={() => handleCopy(card.key, card.copyValue)}
                        className="rounded-md p-1 text-outline transition-colors hover:bg-surface-container hover:text-on-surface"
                      >
                        {copiedKey === card.key ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="font-mono text-sm font-bold break-all text-on-surface">
                      {card.value}
                    </div>
                  </div>
                ))}

                {/* Signed / Unsigned Inspector Card */}
                <div className="flex flex-col justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-4">
                  <span className="text-[11px] font-semibold tracking-wider text-outline uppercase">
                    {bitWidth}-bit Interpretation
                  </span>
                  <div className="space-y-1 font-mono text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="text-outline">Unsigned:</span>
                      <span className="font-bold text-on-surface">{reps.unsignedDecimal}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-outline">Signed (2&apos;s):</span>
                      <span className="font-bold text-on-surface">{reps.signedDecimal}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-outline">Min Bits:</span>
                      <span className="font-bold text-primary">{reps.bitCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              <BitVisualizer
                value={parsed.value}
                bitWidth={bitWidth}
                onToggleBit={handleToggleBit}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default NumberBaseConverterTool;
