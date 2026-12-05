import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, X, RefreshCw, Zap, ZapOff, Layers, Check } from 'lucide-react';
import { CameraErrorView } from './CameraErrorView';
import { CameraErrorType, classifyCameraError } from './cameraErrorLogic';

export interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
}

export const CameraScannerModal: React.FC<CameraScannerModalProps> = ({
  isOpen,
  onClose,
  onCapture,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [errorInfo, setErrorInfo] = useState<{
    type: CameraErrorType;
    message: string;
  } | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasTorch, setHasTorch] = useState<boolean>(false);
  const [torchOn, setTorchOn] = useState<boolean>(false);
  const [batchMode, setBatchMode] = useState<boolean>(false);
  const [batchCount, setBatchCount] = useState<number>(0);
  const [flashActive, setFlashActive] = useState<boolean>(false);

  const startCamera = useCallback(async () => {
    try {
      setErrorInfo(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }

      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          !window.isSecureContext
            ? 'Camera access requires a secure HTTPS or localhost context.'
            : 'Your browser does not support camera capture.'
        );
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      const caps = (track?.getCapabilities?.() || {}) as { torch?: boolean };
      setHasTorch(Boolean(caps.torch));
      setTorchOn(false);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // Video autoplay interruption handled
        }
      }
    } catch (err) {
      setErrorInfo(classifyCameraError(err));
    }
  }, [facingMode]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) void startCamera();
    });

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, startCamera]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (track) {
      try {
        const next = !torchOn;
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
        setTorchOn(next);
      } catch {
        // Torch constraint not supported
      }
    }
  };

  const handleCapture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    onCapture(dataUrl);

    if (batchMode) {
      setBatchCount((c) => c + 1);
      setFlashActive(true);
      setTimeout(() => setFlashActive(false), 200);
    } else {
      onClose();
    }
  };

  const handleFileFallback = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (dataUrl) {
        onCapture(dataUrl);
        if (batchMode) {
          setBatchCount((c) => c + 1);
        } else {
          onClose();
        }
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div className="relative flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-low shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline-variant p-4">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold text-on-surface">Camera Scanner</span>
            {batchMode && (
              <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[11px] font-semibold text-primary">
                Batch Mode ({batchCount})
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {hasTorch && !errorInfo && (
              <button
                type="button"
                onClick={toggleTorch}
                title={torchOn ? 'Turn off flash' : 'Turn on flash'}
                className={`cursor-pointer rounded-lg border p-1.5 transition-colors ${
                  torchOn
                    ? 'border-amber-500/40 bg-amber-500/20 text-amber-500'
                    : 'border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {torchOn ? <Zap className="h-4 w-4" /> : <ZapOff className="h-4 w-4" />}
              </button>
            )}
            {!errorInfo && (
              <>
                <button
                  type="button"
                  onClick={() => setBatchMode((b) => !b)}
                  title={batchMode ? 'Switch to single photo' : 'Switch to batch scanning'}
                  className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    batchMode
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant bg-surface-container text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>{batchMode ? 'Batch' : 'Single'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                  }
                  title="Flip camera"
                  className="cursor-pointer rounded-lg bg-surface-container p-1.5 text-on-surface transition-colors hover:bg-surface-container-high"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Video Canvas Stage */}
        <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden bg-black">
          {errorInfo ? (
            <CameraErrorView
              errorType={errorInfo.type}
              errorMessage={errorInfo.message}
              onRetry={startCamera}
              onFileFallback={handleFileFallback}
            />
          ) : (
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className="h-full w-full object-cover"
            />
          )}

          {!errorInfo && (
            <div className="pointer-events-none absolute inset-8 rounded-xl border-2 border-dashed border-white/60" />
          )}

          {flashActive && (
            <div className="animate-fade-out pointer-events-none absolute inset-0 bg-white" />
          )}
        </div>

        {/* Capture Bar */}
        <div className="flex items-center justify-between border-t border-outline-variant bg-surface-container-lowest p-4">
          <div className="w-24">
            {batchMode && batchCount > 0 && (
              <span className="text-xs font-semibold text-outline">
                {batchCount} {batchCount === 1 ? 'page' : 'pages'}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleCapture}
            disabled={Boolean(errorInfo)}
            className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-primary text-on-primary shadow-lg transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-40"
          >
            <Camera className="h-6 w-6" />
          </button>
          <div className="flex w-24 justify-end">
            {batchMode && batchCount > 0 && (
              <button
                type="button"
                onClick={onClose}
                className="flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-500"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Done</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
