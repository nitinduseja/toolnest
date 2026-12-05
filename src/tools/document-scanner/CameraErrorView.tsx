import React, { useRef } from 'react';
import { AlertCircle, RefreshCw, Upload, ShieldAlert, CameraOff } from 'lucide-react';
import { CameraErrorType } from './cameraErrorLogic';

export interface CameraErrorViewProps {
  errorType: CameraErrorType;
  errorMessage: string;
  onRetry: () => void;
  onFileFallback: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const CameraErrorView: React.FC<CameraErrorViewProps> = ({
  errorType,
  errorMessage,
  onRetry,
  onFileFallback,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mx-auto max-w-md space-y-4 p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500">
        {errorType === 'denied' ? (
          <ShieldAlert className="h-6 w-6" />
        ) : errorType === 'notfound' ? (
          <CameraOff className="h-6 w-6" />
        ) : (
          <AlertCircle className="h-6 w-6" />
        )}
      </div>

      <div className="space-y-1">
        <h4 className="text-sm font-semibold text-on-surface">
          {errorType === 'denied' ? 'Camera Permission Denied' : 'Camera Unavailable'}
        </h4>
        <p className="text-xs text-outline">{errorMessage}</p>
      </div>

      {errorType === 'denied' && (
        <div className="space-y-1.5 rounded-xl border border-outline-variant bg-surface-container p-3 text-left text-[11px] text-on-surface-variant">
          <p className="font-semibold text-on-surface">How to grant permission:</p>
          <ul className="list-inside list-disc space-y-1 text-outline">
            <li>
              Click the <span className="font-semibold text-on-surface">camera / lock icon</span> in
              your browser address bar.
            </li>
            <li>
              Toggle Camera to <span className="font-semibold text-emerald-500">Allow</span>.
            </li>
            <li>
              On Windows, verify{' '}
              <span className="font-semibold text-on-surface">
                Settings &gt; Privacy &gt; Camera
              </span>{' '}
              is turned ON.
            </li>
          </ul>
        </div>
      )}

      {errorType === 'inuse' && (
        <p className="text-[11px] text-outline">
          Please close any other programs using your webcam (Zoom, Teams, Skype, or other tabs) and
          click Try Again.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
        <button
          type="button"
          onClick={onRetry}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Try Again</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload Image / Photo</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.jpg,.jpeg,.png,.webp,.bmp"
          onClick={(e) => e.stopPropagation()}
          onChange={onFileFallback}
          className="hidden"
        />
      </div>
    </div>
  );
};
