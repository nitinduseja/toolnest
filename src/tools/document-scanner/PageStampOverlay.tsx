import React, { useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, Move } from 'lucide-react';
import { StampOverlay } from './scannerDb';

export interface PageStampOverlayProps {
  stamp: StampOverlay | null;
  onUpdate: (stamp: StampOverlay | null) => void;
}

export const PageStampOverlay: React.FC<PageStampOverlayProps> = ({ stamp, onUpdate }) => {
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isSelected, setIsSelected] = useState<boolean>(true);
  const dragStartRef = useRef<{ clientX: number; clientY: number; startX: number; startY: number }>(
    { clientX: 0, clientY: 0, startX: 0, startY: 0 }
  );

  if (!stamp || !stamp.dataUrl) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    setIsSelected(true);
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      startX: stamp.xPercent,
      startY: stamp.yPercent,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const parent = e.currentTarget.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    const deltaX = ((e.clientX - dragStartRef.current.clientX) / rect.width) * 100;
    const deltaY = ((e.clientY - dragStartRef.current.clientY) / rect.height) * 100;

    const nextX = Math.max(0, Math.min(85, dragStartRef.current.startX + deltaX));
    const nextY = Math.max(0, Math.min(85, dragStartRef.current.startY + deltaY));

    onUpdate({ ...stamp, xPercent: nextX, yPercent: nextY });
  };

  const adjustScale = (delta: number) => {
    const nextScale = Math.max(0.5, Math.min(2.5, (stamp.scale || 1) + delta));
    onUpdate({ ...stamp, scale: nextScale });
  };

  const isNearTop = stamp.yPercent < 15;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${stamp.xPercent}%`,
        top: `${stamp.yPercent}%`,
        transform: `scale(${stamp.scale || 1})`,
        transformOrigin: 'top left',
      }}
      onClick={(e) => {
        e.stopPropagation();
        setIsSelected(true);
      }}
      className={`group absolute cursor-grab touch-none rounded border-2 p-1.5 transition-colors select-none active:cursor-grabbing ${
        isSelected
          ? 'border-primary bg-primary/10 shadow-lg'
          : 'border-dashed border-primary/40 bg-white/20 hover:border-primary'
      }`}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => setIsDragging(false)}
        className="h-full w-full"
      >
        <img
          src={stamp.dataUrl}
          alt="Stamp or signature"
          className="pointer-events-none block h-auto w-32 drop-shadow"
        />
      </div>

      {/* Persistent Corner Delete Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onUpdate(null);
        }}
        title="Remove signature"
        className="absolute -top-3 -right-3 z-30 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition-transform hover:scale-110 hover:bg-red-700"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      {/* Floating Scale & Move Toolbar (Directly attached with no hover gap) */}
      <div
        className={`absolute right-0 z-20 flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-highest/95 px-2 py-1 text-[11px] text-on-surface shadow-xl transition-opacity ${
          isNearTop ? 'top-full mt-1.5' : 'bottom-full mb-1.5'
        } ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
      >
        <Move className="h-3 w-3 shrink-0 text-on-surface-variant" />
        <span className="mr-1 text-[10px] text-on-surface-variant">Drag</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            adjustScale(-0.15);
          }}
          title="Make smaller"
          className="cursor-pointer p-0.5 transition-colors hover:text-primary"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            adjustScale(0.15);
          }}
          title="Make larger"
          className="cursor-pointer p-0.5 transition-colors hover:text-primary"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
