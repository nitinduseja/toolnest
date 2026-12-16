import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderSvgToCanvas, downloadPngFromSvg, copyPngToClipboard } from './canvasRenderer';

const downloadFileMock = vi.fn().mockResolvedValue(true);

vi.mock('@/lib/downloads', () => ({
  downloadFile: (...args: unknown[]) => downloadFileMock(...args),
}));

const VALID_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" width="200" height="100"><rect width="200" height="100" /></svg>';

describe('canvasRenderer', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    downloadFileMock.mockClear();
    downloadFileMock.mockResolvedValue(true);
  });

  it('rejects invalid or oversized SVG dimensions', async () => {
    await expect(renderSvgToCanvas('<svg></svg>')).rejects.toThrow('Invalid SVG dimensions');
    await expect(renderSvgToCanvas('<svg viewBox="0 0 20000 100"></svg>', 2)).rejects.toThrow(
      'Image dimensions exceed the supported canvas size'
    );
  });

  it('renders valid SVG to scaled canvas and cleans up object URL', async () => {
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:svg-mock');
    const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const ctx = {
      setTransform: vi.fn(),
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);

    vi.spyOn(globalThis, 'Image').mockImplementation(function MockImg() {
      const img = {
        onload: null as (() => void) | null,
        onerror: null as (() => void) | null,
        set src(_v: string) {
          queueMicrotask(() => img.onload?.());
        },
      };
      return img as unknown as HTMLImageElement;
    });

    const canvas = await renderSvgToCanvas(VALID_SVG, 3);
    expect(createUrl).toHaveBeenCalled();
    expect(revokeUrl).toHaveBeenCalledWith('blob:svg-mock');
    expect(canvas.width).toBe(600);
    expect(canvas.height).toBe(300);
    expect(ctx.setTransform).toHaveBeenCalledWith(3, 0, 0, 3, 0, 0);
    expect(ctx.drawImage).toHaveBeenCalled();
  });

  it('rejects if image fails to load', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:svg-err');
    const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    vi.spyOn(globalThis, 'Image').mockImplementation(function MockErrImg() {
      const img = {
        onload: null as (() => void) | null,
        onerror: null as (() => void) | null,
        set src(_v: string) {
          queueMicrotask(() => img.onerror?.());
        },
      };
      return img as unknown as HTMLImageElement;
    });

    await expect(renderSvgToCanvas(VALID_SVG)).rejects.toThrow('Failed to load SVG into image');
    expect(revokeUrl).toHaveBeenCalledWith('blob:svg-err');
  });

  it('downloads PNG from SVG and handles clipboard copy branches', async () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:svg-dl');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      setTransform: vi.fn(),
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) => {
      cb(new Blob(['png'], { type: 'image/png' }));
    });
    vi.spyOn(globalThis, 'Image').mockImplementation(function MockOkImg() {
      const img = {
        onload: null as (() => void) | null,
        set src(_v: string) {
          queueMicrotask(() => img.onload?.());
        },
      };
      return img as unknown as HTMLImageElement;
    });

    const dlOk = await downloadPngFromSvg(VALID_SVG, 'snippet.png');
    expect(dlOk).toBe(true);
    expect(downloadFileMock).toHaveBeenCalledWith(expect.any(Blob), {
      filename: 'snippet.png',
      mimeType: 'image/png',
    });

    const writeMock = vi.fn().mockResolvedValue(undefined);
    const clipboardObj = navigator.clipboard as unknown as { write?: typeof writeMock };
    const prevWrite = clipboardObj.write;
    clipboardObj.write = writeMock;
    vi.stubGlobal(
      'ClipboardItem',
      class MockClipboardItem {
        data: Record<string, Blob>;
        constructor(data: Record<string, Blob>) {
          this.data = data;
        }
      }
    );

    const clipOk = await copyPngToClipboard(VALID_SVG);
    expect(clipOk).toBe(true);
    expect(writeMock).toHaveBeenCalledTimes(1);

    clipboardObj.write = prevWrite;
    vi.unstubAllGlobals();
  });
});
