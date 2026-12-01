import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { downloadFile, downloadZip } from './index';

describe('downloads helpers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    if (!URL.createObjectURL) {
      Object.defineProperty(URL, 'createObjectURL', {
        writable: true,
        value: vi.fn(() => 'blob:mock-file'),
      });
    } else {
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-file');
    }
    if (!URL.revokeObjectURL) {
      Object.defineProperty(URL, 'revokeObjectURL', {
        writable: true,
        value: vi.fn(),
      });
    } else {
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    }
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('downloads text content and schedules object URL revocation', () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const ok = downloadFile('{"hello":true}', {
      filename: 'data.json',
      mimeType: 'application/json',
    });

    expect(ok).toBe(true);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-file');
  });

  it('bundles string and Uint8Array entries into a ZIP archive', () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const ok = downloadZip(
      {
        'notes.txt': 'hello world',
        'bytes.bin': new Uint8Array([1, 2, 3]),
      },
      'bundle.zip'
    );

    expect(ok).toBe(true);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('returns false gracefully when createObjectURL throws', () => {
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => {
      throw new Error('URL failure');
    });

    expect(downloadFile('fail', { filename: 'fail.txt' })).toBe(false);
  });
});
