import React, { useRef, useState, useEffect } from 'react';
import { PenTool, X, RotateCcw, Check, Stamp } from 'lucide-react';
import { generateOfficialStamp, StampType } from './stampGeneratorLogic';

export interface SignaturePadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (signatureDataUrl: string) => void;
}

export const SignaturePadModal: React.FC<SignaturePadModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tab, setTab] = useState<'draw' | 'stamp'>('draw');
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [penColor, setPenColor] = useState<string>('#0f172a');
  const [hasDrawn, setHasDrawn] = useState<boolean>(false);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 500;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
  };

  useEffect(() => {
    if (isOpen) {
      initCanvas();
    }
  }, [isOpen, tab]);

  const handleSelectStamp = (st: StampType) => {
    if (!canvasRef.current) return;
    generateOfficialStamp(canvasRef.current, st);
    setHasDrawn(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
    setHasDrawn(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setHasDrawn(false);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="relative flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTab('draw')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'draw'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
              <span>Signature Pad</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('stamp')}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'stamp'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <Stamp className="h-3.5 w-3.5" />
              <span>Business Stamp</span>
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Canvas Drawing Stage */}
        <div className="flex flex-col items-center justify-center gap-3 bg-white p-4">
          {tab === 'stamp' && (
            <div className="flex w-full flex-wrap items-center justify-center gap-2 border-b border-slate-200 pb-2">
              {(['APPROVED', 'CONFIDENTIAL', 'PAID', 'DRAFT'] as StampType[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => handleSelectStamp(st)}
                  className="rounded border border-slate-300 px-2.5 py-1 text-xs font-bold transition-colors hover:bg-slate-100"
                >
                  {st}
                </button>
              ))}
            </div>
          )}
          <canvas
            ref={canvasRef}
            onPointerDown={tab === 'draw' ? handlePointerDown : undefined}
            onPointerMove={tab === 'draw' ? handlePointerMove : undefined}
            onPointerUp={tab === 'draw' ? handlePointerUp : undefined}
            className="h-48 w-full cursor-crosshair touch-none rounded-xl border border-dashed border-slate-300"
          />
        </div>

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-lowest p-3 text-xs">
          <div className="flex items-center gap-2">
            {tab === 'draw' && (
              <>
                <span className="text-outline">Color:</span>
                {['#0f172a', '#1d4ed8', '#059669', '#dc2626'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setPenColor(col)}
                    style={{ backgroundColor: col }}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${
                      penColor === col
                        ? 'scale-110 border-primary ring-2 ring-primary/40'
                        : 'border-white'
                    }`}
                  />
                ))}
              </>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="flex items-center gap-1 rounded-lg bg-surface-container px-2.5 py-1 text-on-surface hover:bg-surface-container-high"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={!hasDrawn}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 font-semibold text-on-primary shadow-xs hover:bg-primary/90 disabled:opacity-40"
          >
            <Check className="h-4 w-4" />
            <span>Apply to Page</span>
          </button>
        </div>
      </div>
    </div>
  );
};
