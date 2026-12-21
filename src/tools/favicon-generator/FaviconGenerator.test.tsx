import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FaviconGeneratorTool } from './index';

const downloadsMocks = vi.hoisted(() => ({
  downloadFile: vi.fn(),
  downloadZip: vi.fn(),
}));

vi.mock('@/lib/downloads', () => downloadsMocks);

vi.mock('./faviconLogic', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./faviconLogic')>();
  const makeIconBlob = () => ({
    arrayBuffer: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3]).buffer),
  });
  return {
    ...actual,
    createSampleLogoFile: vi
      .fn()
      .mockResolvedValue(new File(['mock'], 'toolnest-logo.png', { type: 'image/png' })),
    generateIcons: vi.fn().mockResolvedValue({
      pngIcons: [
        {
          id: 'png-32',
          name: 'Favicon 32x32',
          size: 32,
          filename: 'favicon-32x32.png',
          dataUrl: 'data:image/png;base64,AAA',
          blob: makeIconBlob(),
        },
      ],
      icoIcon: {
        id: 'ico',
        name: 'Multi-Size ICO',
        size: 32,
        filename: 'favicon.ico',
        dataUrl: 'data:image/x-icon;base64,BBB',
        blob: makeIconBlob(),
      },
    }),
  };
});

describe('FaviconGeneratorTool', () => {
  const originalImage = globalThis.Image;

  beforeEach(() => {
    vi.clearAllMocks();
    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      private _src = '';
      get src() {
        return this._src;
      }
      set src(val: string) {
        this._src = val;
        queueMicrotask(() => this.onload?.());
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    if (!URL.createObjectURL) {
      Object.defineProperty(URL, 'createObjectURL', {
        writable: true,
        value: vi.fn(() => 'blob:mock-logo'),
      });
    } else {
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-logo');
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
    globalThis.Image = originalImage;
    vi.restoreAllMocks();
  });

  it('generates sample icons, downloads individual icon and ZIP suite, and handles upload', async () => {
    const { container } = render(<FaviconGeneratorTool />);

    expect(screen.getByText('Favicon & App Icon Generator')).toBeInTheDocument();
    await screen.findByText('GENERATED ICONS (2)');

    fireEvent.click(screen.getByTitle('Download favicon.ico'));
    expect(downloadsMocks.downloadFile).toHaveBeenCalledWith(expect.anything(), {
      filename: 'favicon.ico',
    });

    fireEvent.click(screen.getByRole('button', { name: /Download ZIP Suite \(2 assets\)/i }));
    await waitFor(() => {
      expect(downloadsMocks.downloadZip).toHaveBeenCalledWith(
        expect.objectContaining({
          'favicon.ico': expect.any(Uint8Array),
          'favicon-32x32.png': expect.any(Uint8Array),
          'site.webmanifest': expect.any(String),
        }),
        'favicon-suite.zip'
      );
    });

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const customPng = new File(['png'], 'brand.png', { type: 'image/png' });
    fireEvent.change(input, { target: { files: [customPng] } });
    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalledWith(customPng);
    });

    fireEvent.click(screen.getByRole('button', { name: /Sample Logo/i }));
    await waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalled());
  });

  it('copies the generated HTML link tags to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<FaviconGeneratorTool />);
    await screen.findByText('GENERATED ICONS (2)');

    fireEvent.click(screen.getByRole('button', { name: /Copy HTML/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
