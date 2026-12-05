import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, SplitSquareVertical } from 'lucide-react';
import { ImageFileItem } from './types';
import { formatBytes, calculateSavings } from './compressorLogic';

export interface ImageComparisonModalProps {
  item: ImageFileItem | null;
  onClose: () => void;
}

export const ImageComparisonModal: React.FC<ImageComparisonModalProps> = ({ item, onClose }) => {
  const [sliderPos, setSliderPos] = useState<number>(50); // percentage 0 to 100
  const [containerEl, setContainerEl] = useState<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  const handleContainerRef = useCallback((el: HTMLDivElement | null) => {
    containerRef.current = el;
    setContainerEl((prev) => (prev === el ? prev : el));
  }, []);

  useEffect(() => {
    if (!containerEl) return;
    const updateWidth = () => setContainerWidth(containerEl.clientWidth);
    const raf = requestAnimationFrame(updateWidth);
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(containerEl);
      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
      };
    }
    return () => cancelAnimationFrame(raf);
  }, [containerEl]);

  if (!item || !item.compressedUrl) return null;

  const savings = calculateSavings(item.originalSize, item.compressedSize);

  const updatePosition = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  const handleMouseDown = () => {
    isDraggingRef.current = true;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingRef.current) updatePosition(e.clientX);
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) updatePosition(e.touches[0].clientX);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs select-none"
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-outline-variant p-4">
          <div className="flex min-w-0 items-center gap-2">
            <SplitSquareVertical className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0">
              <span className="block truncate text-sm font-semibold text-on-surface">
                {item.name}
              </span>
              <span className="text-xs text-outline">
                Drag slider to inspect compressed quality
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="font-mono text-xs">
              <span className="text-outline">Original: </span>
              <strong className="text-on-surface">{formatBytes(item.originalSize)}</strong>
              <span className="mx-1 text-outline">→</span>
              <span className="font-bold text-primary">{formatBytes(item.compressedSize)}</span>
              <span className="ml-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-bold text-emerald-600">
                -{savings.percent}%
              </span>
            </span>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Comparison Stage */}
        <div className="relative flex min-h-[360px] flex-1 items-center justify-center overflow-hidden bg-surface-container-lowest p-4">
          <div
            ref={handleContainerRef}
            className="relative max-h-[70vh] max-w-full overflow-hidden rounded-xl border border-outline-variant shadow-lg"
          >
            {/* Compressed Background (Right Side) */}
            <img
              src={item.compressedUrl}
              alt="Compressed"
              className="block max-h-[70vh] max-w-full object-contain"
            />

            {/* Original Overlay (Left Side) */}
            <div className="absolute inset-0 overflow-hidden" style={{ width: `${sliderPos}%` }}>
              <img
                src={item.originalUrl}
                alt="Original"
                className="absolute inset-0 h-full max-w-none object-cover"
                style={{
                  width: containerWidth ?? '100%',
                }}
              />
            </div>

            {/* Labels */}
            <span className="pointer-events-none absolute top-3 left-3 rounded bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">
              Original ({item.originalWidth}×{item.originalHeight})
            </span>
            <span className="pointer-events-none absolute top-3 right-3 rounded bg-primary/90 px-2 py-0.5 text-[11px] font-semibold text-on-primary">
              Compressed ({item.compressedWidth}×{item.compressedHeight})
            </span>

            {/* Draggable Divider */}
            <div
              onMouseDown={handleMouseDown}
              onTouchMove={handleTouchMove}
              className="absolute top-0 bottom-0 flex w-1 cursor-ew-resize items-center justify-center bg-white shadow-2xl"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="pointer-events-none flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-black shadow-md">
                ↔
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
