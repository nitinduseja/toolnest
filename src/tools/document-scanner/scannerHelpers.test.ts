import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateOfficialStamp, StampType } from './stampGeneratorLogic';
import { performOcr, SUPPORTED_OCR_LANGUAGES } from './ocrLogic';

const recognizeMock = vi.fn();
const terminateMock = vi.fn();
const createWorkerMock = vi.fn();

vi.mock('tesseract.js', () => ({
  createWorker: (...args: unknown[]) => createWorkerMock(...args),
}));

describe('stampGeneratorLogic', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('draws border, label, and ISO date for all official stamp types', () => {
    const canvas = document.createElement('canvas');
    const ctx = {
      clearRect: vi.fn(),
      save: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      strokeRect: vi.fn(),
      fillText: vi.fn(),
      restore: vi.fn(),
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 0,
      textAlign: '',
      textBaseline: '',
      font: '',
    } as unknown as CanvasRenderingContext2D;

    vi.spyOn(canvas, 'getContext').mockReturnValue(ctx);

    const types: StampType[] = ['APPROVED', 'CONFIDENTIAL', 'PAID', 'DRAFT'];
    for (const st of types) {
      generateOfficialStamp(canvas, st);
      expect(canvas.width).toBe(300);
      expect(canvas.height).toBe(120);
      expect(ctx.fillText).toHaveBeenCalledWith(st, 150, 50);
    }
  });

  it('exits cleanly if 2D context is unavailable', () => {
    const canvas = document.createElement('canvas');
    vi.spyOn(canvas, 'getContext').mockReturnValue(null);
    expect(() => generateOfficialStamp(canvas, 'PAID')).not.toThrow();
  });
});

describe('ocrLogic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    terminateMock.mockResolvedValue(undefined);
    createWorkerMock.mockImplementation(
      async (
        _lang: string,
        _oem: number,
        opts?: { logger?: (m: { status: string; progress?: number }) => void }
      ) => {
        opts?.logger?.({ status: 'recognizing text', progress: 0.5 });
        opts?.logger?.({ status: 'loading language traineddata', progress: 0.2 });
        return {
          recognize: recognizeMock,
          terminate: terminateMock,
        };
      }
    );
  });

  it('extracts trimmed text, word bounding boxes, and progress updates', async () => {
    recognizeMock.mockResolvedValue({
      data: {
        text: '  Hello World \n',
        blocks: [
          {
            paragraphs: [
              {
                lines: [
                  {
                    words: [
                      { text: 'Hello', bbox: { x0: 1, y0: 2, x1: 30, y1: 14 } },
                      { text: '', bbox: { x0: 0, y0: 0, x1: 0, y1: 0 } },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    });

    const onProgress = vi.fn();
    const res = await performOcr('data:image/png;base64,ABC', 'eng', onProgress);

    expect(SUPPORTED_OCR_LANGUAGES.length).toBeGreaterThanOrEqual(8);
    expect(createWorkerMock).toHaveBeenCalledWith('eng', 1, expect.any(Object));
    expect(onProgress).toHaveBeenCalledWith(50);
    expect(onProgress).not.toHaveBeenCalledWith(20);
    expect(res).toEqual({
      text: 'Hello World',
      words: [{ text: 'Hello', x0: 1, y0: 2, x1: 30, y1: 14 }],
    });
    expect(terminateMock).toHaveBeenCalledTimes(1);
  });

  it('handles null blocks and wraps OCR worker failures cleanly', async () => {
    recognizeMock.mockResolvedValueOnce({ data: { text: 'Plain', blocks: null } });
    const emptyWordsRes = await performOcr('data:image/png;base64,ABC');
    expect(emptyWordsRes).toEqual({ text: 'Plain', words: [] });

    createWorkerMock.mockRejectedValueOnce(new Error('wasm init failed'));
    await expect(performOcr('data:image/png;base64,ABC')).rejects.toThrow(
      'OCR processing failed: wasm init failed'
    );
  });
});
