import React from 'react';
import { BitWidth } from './types';
import { toFixedBinary } from './numberBaseLogic';

interface BitVisualizerProps {
  value: bigint;
  bitWidth: BitWidth;
  onToggleBit: (bitIndex: number) => void;
}

export const BitVisualizer: React.FC<BitVisualizerProps> = ({ value, bitWidth, onToggleBit }) => {
  const displayWidth: BitWidth = bitWidth === 64 ? 32 : bitWidth;
  const bits = toFixedBinary(value, displayWidth).split('');
  const nibbles: { startIdx: number; bits: string[] }[] = [];

  for (let i = 0; i < bits.length; i += 4) {
    nibbles.push({
      startIdx: displayWidth - 1 - i,
      bits: bits.slice(i, i + 4),
    });
  }

  return (
    <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-on-surface uppercase">
            Interactive Bit Visualizer
          </h3>
          <p className="text-[11px] text-outline">
            Click any bit to toggle it live (
            {bitWidth === 64 ? 'showing lower 32 bits' : `${displayWidth}-bit register`}).
          </p>
        </div>
        <span className="font-mono text-[11px] text-on-surface-variant">
          MSB {displayWidth - 1} → LSB 0
        </span>
      </div>

      <div className="flex flex-wrap gap-3">
        {nibbles.map((nibble) => (
          <div key={nibble.startIdx} className="space-y-1">
            <div className="flex gap-1">
              {nibble.bits.map((bit, offset) => {
                const bitIdx = nibble.startIdx - offset;
                const isOn = bit === '1';
                return (
                  <button
                    key={bitIdx}
                    type="button"
                    aria-label={`Toggle bit ${bitIdx}`}
                    aria-pressed={isOn}
                    onClick={() => onToggleBit(bitIdx)}
                    className={`flex h-9 w-8 flex-col items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors ${
                      isOn
                        ? 'border-primary bg-primary text-on-primary shadow-xs'
                        : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span>{bit}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between px-0.5 font-mono text-[9px] text-outline">
              <span>{nibble.startIdx}</span>
              <span>{nibble.startIdx - 3}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
