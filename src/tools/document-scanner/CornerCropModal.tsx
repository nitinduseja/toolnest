import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Crop, X, Sparkles, RotateCcw, Check } from 'lucide-react';
import {
  Point,
  QuadCorners,
  getDefaultCorners,
  detectDocumentCorners,
  distance,
} from './edgeDetectionLogic';
import { warpPerspective } from './perspectiveLogic';
import { MagnifierLoupe } from './MagnifierLoupe';

export interface CornerCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  onClose: () => void;
  onApply: (croppedDataUrl: string) => void;
}

type CornerKey = 'tl' | 'tr' | 'br' | 'bl';

export const CornerCropModal: React.FC<CornerCropModalProps> = ({
  isOpen,
  imageSrc,
  onClose,
  onApply,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);
  const handleCanvasRef = useCallback((el: HTMLCanvasElement | null) => {
    canvasRef.current = el;
    setCanvasEl((prev) => (prev === el ? prev : el));
  }, []);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [corners, setCorners] = useState<QuadCorners | null>(null);
  const [activeHandle, setActiveHandle] = useState<CornerKey | null>(null);
  const [screenPos, setScreenPos] = useState<Point | null>(null);

  const drawStage = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img || !corners) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Draw shaded polygon
    ctx.beginPath();
    ctx.moveTo(corners.tl.x, corners.tl.y);
    ctx.lineTo(corners.tr.x, corners.tr.y);
    ctx.lineTo(corners.br.x, corners.br.y);
    ctx.lineTo(corners.bl.x, corners.bl.y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#0ea5e9';
    ctx.stroke();

    // Draw 4 handles
    const entries: [CornerKey, Point][] = [
      ['tl', corners.tl],
      ['tr', corners.tr],
      ['br', corners.br],
      ['bl', corners.bl],
    ];

    for (const [, pt] of entries) {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 10, 0, 2 * Math.PI);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
    }
  }, [corners]);

  useEffect(() => {
    if (!isOpen || !imageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imgData = ctx.getImageData(0, 0, img.width, img.height);
          const detected = detectDocumentCorners(imgData);
          setCorners(detected);
        }
      }
    };
    img.src = imageSrc;
  }, [isOpen, imageSrc]);

  useEffect(() => {
    drawStage();
  }, [drawStage]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!corners || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const p: Point = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };

    let closest: CornerKey = 'tl';
    let minDist = Infinity;
    const list: [CornerKey, Point][] = [
      ['tl', corners.tl],
      ['tr', corners.tr],
      ['br', corners.br],
      ['bl', corners.bl],
    ];
    for (const [key, pt] of list) {
      const d = distance(p, pt);
      if (d < minDist) {
        minDist = d;
        closest = key;
      }
    }
    if (minDist < 45 * scaleX) {
      setActiveHandle(closest);
      const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
      if (parentRect) {
        setScreenPos({ x: e.clientX - parentRect.left, y: e.clientY - parentRect.top });
      }
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeHandle || !corners || !canvasRef.current) return;
    const parentRect = e.currentTarget.parentElement?.getBoundingClientRect();
    if (parentRect) {
      setScreenPos({ x: e.clientX - parentRect.left, y: e.clientY - parentRect.top });
    }
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = Math.max(0, Math.min(canvasRef.current.width, (e.clientX - rect.left) * scaleX));
    const y = Math.max(0, Math.min(canvasRef.current.height, (e.clientY - rect.top) * scaleY));

    setCorners((prev) => (prev ? { ...prev, [activeHandle]: { x, y } } : null));
  };

  const handlePointerUp = () => {
    setActiveHandle(null);
    setScreenPos(null);
  };

  const handleApply = () => {
    const canvas = canvasRef.current;
    if (!canvas || !corners) return;
    const ctx = canvas.getContext('2d');
    const img = imgRef.current;
    if (!ctx || !img) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const srcData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const warped = warpPerspective(srcData, corners);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = warped.width;
    outCanvas.height = warped.height;
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;
    outCtx.putImageData(warped, 0, 0);

    onApply(outCanvas.toDataURL('image/jpeg', 0.94));
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Crop className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-on-surface">
              Document Edge Detection & Perspective Warp
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Canvas Workspace */}
        <div className="relative flex min-h-[300px] flex-1 items-center justify-center overflow-auto bg-black/90 p-4">
          <canvas
            ref={handleCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="max-h-[60vh] max-w-full cursor-crosshair touch-none rounded object-contain shadow-md"
          />
          <MagnifierLoupe
            sourceCanvas={canvasEl}
            pos={corners && activeHandle ? corners[activeHandle] : null}
            screenPos={screenPos}
            visible={!!activeHandle}
          />
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-lowest p-3 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (canvasRef.current && imgRef.current) {
                  const ctx = canvasRef.current.getContext('2d');
                  if (ctx) {
                    ctx.drawImage(imgRef.current, 0, 0);
                    const imgData = ctx.getImageData(
                      0,
                      0,
                      imgRef.current.width,
                      imgRef.current.height
                    );
                    setCorners(detectDocumentCorners(imgData));
                  }
                }
              }}
              className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>Auto-Detect</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (canvasRef.current) {
                  setCorners(
                    getDefaultCorners(canvasRef.current.width, canvasRef.current.height, 0.02)
                  );
                }
              }}
              className="flex items-center gap-1.5 rounded-lg bg-surface-container px-3 py-1.5 font-medium text-on-surface transition-colors hover:bg-surface-container-high"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Corners</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleApply}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
          >
            <Check className="h-4 w-4" />
            <span>Apply Crop & Perspective</span>
          </button>
        </div>
      </div>
    </div>
  );
};
