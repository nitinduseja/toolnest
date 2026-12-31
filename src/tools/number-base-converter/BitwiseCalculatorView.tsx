import React, { useState, useMemo } from 'react';
import { Copy, Check, AlertTriangle } from 'lucide-react';
import { BitWidth, BitwiseOp } from './types';
import { COMMON_BASES, computeBitwise, groupBinary, toFixedBinary } from './numberBaseLogic';
import { copyToClipboard } from '@/lib/clipboard';

const BITWISE_OPS: { id: BitwiseOp; label: string; symbol: string }[] = [
  { id: 'AND', label: 'AND', symbol: '&' },
  { id: 'OR', label: 'OR', symbol: '|' },
  { id: 'XOR', label: 'XOR', symbol: '^' },
  { id: 'NOT', label: 'NOT', symbol: '~A' },
  { id: 'LSH', label: 'LSH', symbol: '<<' },
  { id: 'RSH', label: 'RSH', symbol: '>>' },
];

const BIT_WIDTHS: BitWidth[] = [8, 16, 32, 64];

export const BitwiseCalculatorView: React.FC = () => {
  const [operandA, setOperandA] = useState('0b11001010');
  const [baseA, setBaseA] = useState(2);
  const [operandB, setOperandB] = useState('0b10101100');
  const [baseB, setBaseB] = useState(2);
  const [op, setOp] = useState<BitwiseOp>('AND');
  const [bitWidth, setBitWidth] = useState<BitWidth>(8);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const calc = useMemo(
    () => computeBitwise({ operandA, baseA, operandB, baseB, op, bitWidth }),
    [operandA, baseA, operandB, baseB, op, bitWidth]
  );

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  const displayWidth: BitWidth = bitWidth === 64 ? 32 : bitWidth;

  return (
    <div className="space-y-4">
      {/* Controls Grid */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-outline-variant bg-surface-container-low p-4 lg:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="bw-operand-a" className="text-xs font-semibold text-on-surface">
              Operand A
            </label>
            <select
              aria-label="Base for Operand A"
              value={baseA}
              onChange={(e) => setBaseA(Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface px-2 py-1 text-xs text-on-surface focus:outline-none"
            >
              {COMMON_BASES.map((b) => (
                <option key={b.base} value={b.base}>
                  {b.label} (Base {b.base})
                </option>
              ))}
            </select>
          </div>
          <input
            id="bw-operand-a"
            type="text"
            value={operandA}
            onChange={(e) => setOperandA(e.target.value)}
            placeholder="Enter Operand A..."
            className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="bw-operand-b" className="text-xs font-semibold text-on-surface">
              {op === 'LSH' || op === 'RSH' ? 'Shift Amount' : 'Operand B'}
            </label>
            <select
              aria-label="Base for Operand B"
              value={baseB}
              disabled={op === 'NOT'}
              onChange={(e) => setBaseB(Number(e.target.value))}
              className="rounded-lg border border-outline-variant bg-surface px-2 py-1 text-xs text-on-surface focus:outline-none disabled:opacity-40"
            >
              {COMMON_BASES.map((b) => (
                <option key={b.base} value={b.base}>
                  {b.label} (Base {b.base})
                </option>
              ))}
            </select>
          </div>
          <input
            id="bw-operand-b"
            type="text"
            value={operandB}
            disabled={op === 'NOT'}
            onChange={(e) => setOperandB(e.target.value)}
            placeholder={op === 'NOT' ? 'Not used for unary NOT (~A)' : 'Enter Operand B...'}
            className="w-full rounded-xl border border-outline-variant bg-surface px-3 py-2 font-mono text-sm text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none disabled:opacity-40"
          />
        </div>
      </div>

      {/* Operation & Bit Width Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-low p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {BITWISE_OPS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setOp(item.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                op === item.id
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'border border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
              }`}
            >
              {item.label} ({item.symbol})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-outline-variant/60 bg-surface-container p-1">
          {BIT_WIDTHS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setBitWidth(w)}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                bitWidth === w
                  ? 'bg-primary-container text-on-primary-container shadow-xs'
                  : 'text-outline hover:text-on-surface'
              }`}
            >
              {w}-bit
            </button>
          ))}
        </div>
      </div>

      {!calc.valid && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-500">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{calc.error}</span>
        </div>
      )}

      {calc.valid && calc.reps && calc.valueA !== undefined && calc.result !== undefined && (
        <div className="space-y-4">
          {/* Aligned Bit Comparison */}
          <div className="space-y-2 overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-4 font-mono text-xs">
            <div className="flex items-center gap-4">
              <span className="w-16 shrink-0 text-outline">A</span>
              <span className="tracking-wider text-on-surface">
                {groupBinary(toFixedBinary(calc.valueA, displayWidth), 4)}
              </span>
            </div>
            {op !== 'NOT' && calc.valueB !== undefined && (
              <div className="flex items-center gap-4">
                <span className="w-16 shrink-0 text-outline">{op} B</span>
                <span className="tracking-wider text-on-surface">
                  {groupBinary(toFixedBinary(calc.valueB, displayWidth), 4)}
                </span>
              </div>
            )}
            <div className="h-px bg-outline-variant/60" />
            <div className="flex items-center gap-4">
              <span className="w-16 shrink-0 font-bold text-primary">Result</span>
              <span className="font-bold tracking-wider text-primary">
                {groupBinary(toFixedBinary(calc.result, displayWidth), 4)}
              </span>
            </div>
          </div>

          {/* Result Output Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { key: 'bin', label: 'Binary (2)', value: calc.reps.binaryGrouped },
              { key: 'oct', label: 'Octal (8)', value: calc.reps.octal },
              {
                key: 'dec',
                label: `Decimal (Unsigned)`,
                value: calc.reps.unsignedDecimal,
                sub: `Signed: ${calc.reps.signedDecimal}`,
              },
              { key: 'hex', label: 'Hex (16)', value: `0x${calc.reps.hex}` },
            ].map((card) => (
              <div
                key={card.key}
                className="flex flex-col justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-low p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-wider text-outline uppercase">
                    {card.label}
                  </span>
                  <button
                    type="button"
                    aria-label={`Copy ${card.label}`}
                    onClick={() => handleCopy(card.key, card.value)}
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
                {card.sub && <span className="font-mono text-[11px] text-outline">{card.sub}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
