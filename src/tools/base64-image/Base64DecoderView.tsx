import React from 'react';
import { Image as ImageIcon } from 'lucide-react';
import type { ParsedBase64Image } from './base64ImageLogic';

interface Base64DecoderViewProps {
  base64Input: string;
  setBase64Input: (val: string) => void;
  decodedResult: ParsedBase64Image;
}

export const Base64DecoderView: React.FC<Base64DecoderViewProps> = ({
  base64Input,
  setBase64Input,
  decodedResult,
}) => {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1 text-xs text-outline">
          <span className="font-medium text-on-surface">Base64 String or Data URL Input</span>
          <span className="font-mono text-[11px]">{base64Input.length} chars</span>
        </div>
        <textarea
          value={base64Input}
          onChange={(e) => setBase64Input(e.target.value)}
          placeholder="Paste data:image/...;base64,... or raw base64 string here..."
          className="h-80 w-full resize-y rounded-xl border border-outline-variant bg-surface-container-low p-4 font-mono text-xs text-on-surface placeholder:text-outline focus:ring-2 focus:ring-primary-container focus:outline-none sm:h-96"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between px-1 text-xs text-outline">
          <span className="font-medium text-on-surface">Decoded Image Preview</span>
          {decodedResult.valid && (
            <span className="rounded bg-surface-container-high px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
              {decodedResult.mimeType}
            </span>
          )}
        </div>

        <div className="flex h-80 w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest p-4 sm:h-96">
          {decodedResult.valid ? (
            <img
              src={decodedResult.dataUrl}
              alt="Decoded Preview"
              className="max-h-full max-w-full rounded object-contain shadow-xs"
            />
          ) : (
            <div className="space-y-2 text-center text-xs text-outline">
              <ImageIcon className="mx-auto h-8 w-8 opacity-40" />
              <span>
                {decodedResult.error || 'Enter a valid Base64 string to render image preview'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
