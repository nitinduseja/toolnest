import { describe, it, expect, vi, afterEach } from 'vitest';
import { buildIcoBinary, IcoImageEntry } from './icoBuilderLogic';
import {
  generateHtmlSnippet,
  generateManifestJson,
  renderResizedBlob,
  generateIcons,
  createSampleLogoFile,
} from './faviconLogic';

function mockCanvasEnvironment(options?: { failContext?: boolean; failBlob?: boolean }) {
  const ctxMock = options?.failContext
    ? null
    : {
        imageSmoothingEnabled: false,
        imageSmoothingQuality: 'low',
        drawImage: vi.fn(),
        createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
        fillStyle: '',
        beginPath: vi.fn(),
        roundRect: vi.fn(),
        fill: vi.fn(),
        font: '',
        textAlign: '',
        textBaseline: '',
        fillText: vi.fn(),
      };

  const origCreateElement = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
    if (tagName === 'canvas') {
      return {
        width: 0,
        height: 0,
        getContext: () => ctxMock,
        toDataURL: () => 'data:image/png;base64,iVBORw0KGgo=',
        toBlob: (cb: (blob: Blob | null) => void) => {
          if (options?.failBlob) {
            cb(null);
            return;
          }
          const bytes = new Uint8Array([137, 80, 78, 71]);
          cb({
            size: bytes.length,
            type: 'image/png',
            arrayBuffer: async () => bytes.buffer,
          } as unknown as Blob);
        },
      } as unknown as HTMLCanvasElement;
    }
    return origCreateElement(tagName);
  });
}

describe('icoBuilderLogic', () => {
  it('constructs a valid ICO binary header and entries', () => {
    const mockImage1: IcoImageEntry = {
      width: 16,
      height: 16,
      bytes: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    };
    const mockImage2: IcoImageEntry = {
      width: 32,
      height: 32,
      bytes: new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3, 4]),
    };

    const icoBytes = buildIcoBinary([mockImage1, mockImage2]);
    const view = new DataView(icoBytes.buffer);

    expect(view.getUint16(0, true)).toBe(0);
    expect(view.getUint16(2, true)).toBe(1);
    expect(view.getUint16(4, true)).toBe(2);
    expect(view.getUint8(6)).toBe(16);
    expect(view.getUint8(7)).toBe(16);
    expect(view.getUint32(14, true)).toBe(8);
    expect(view.getUint8(22)).toBe(32);
    expect(view.getUint8(23)).toBe(32);
    expect(view.getUint32(30, true)).toBe(12);
  });
});

describe('faviconLogic', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generates HTML link tags', () => {
    const html = generateHtmlSnippet();
    expect(html).toContain('rel="icon" type="image/x-icon" href="/favicon.ico"');
    expect(html).toContain('rel="apple-touch-icon" sizes="180x180"');
    expect(html).toContain('rel="manifest" href="/site.webmanifest"');
  });

  it('generates valid webmanifest JSON with custom values and defaults', () => {
    const json = generateManifestJson({
      name: 'Test App',
      shortName: 'Test',
      themeColor: '#6366f1',
      backgroundColor: '#ffffff',
    });
    const parsed = JSON.parse(json);
    expect(parsed.name).toBe('Test App');
    expect(parsed.short_name).toBe('Test');
    expect(parsed.icons).toHaveLength(2);
    expect(parsed.display).toBe('standalone');

    const defaultsParsed = JSON.parse(
      generateManifestJson({ name: '', shortName: '', themeColor: '', backgroundColor: '' })
    );
    expect(defaultsParsed.name).toBe('My Application');
    expect(defaultsParsed.short_name).toBe('App');
    expect(defaultsParsed.theme_color).toBe('#6366f1');
    expect(defaultsParsed.background_color).toBe('#ffffff');
  });

  it('renders resized icon blobs and throws cleanly on missing canvas context or blob failure', async () => {
    mockCanvasEnvironment();
    const img = {} as HTMLImageElement;

    const resized = await renderResizedBlob(img, 32);
    expect(resized.dataUrl).toContain('data:image/png');
    expect(Array.from(resized.bytes)).toEqual([137, 80, 78, 71]);

    vi.restoreAllMocks();
    mockCanvasEnvironment({ failContext: true });
    expect(() => renderResizedBlob(img, 16)).toThrow('Canvas 2D context not available');

    vi.restoreAllMocks();
    mockCanvasEnvironment({ failBlob: true });
    await expect(renderResizedBlob(img, 16)).rejects.toThrow('Failed to generate 16x16 icon');
  });

  it('generates 5 canonical PNG icons, multi-resolution ICO bundle, and sample logo file', async () => {
    mockCanvasEnvironment();
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:favicon-ico');

    const { pngIcons, icoIcon } = await generateIcons({} as HTMLImageElement);
    expect(pngIcons).toHaveLength(5);
    expect(pngIcons.map((i) => i.size)).toEqual([16, 32, 180, 192, 512]);
    expect(icoIcon.filename).toBe('favicon.ico');
    expect(icoIcon.dataUrl).toBe('blob:favicon-ico');

    const sampleFile = await createSampleLogoFile();
    expect(sampleFile.name).toBe('sample-logo.png');
    expect(sampleFile.type).toBe('image/png');
  });
});
