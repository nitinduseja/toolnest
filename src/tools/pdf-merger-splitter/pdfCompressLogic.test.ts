import { describe, it, expect, vi, afterEach } from 'vitest';
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from 'pdf-lib';
import { compressPdfDocument } from './pdfCompressLogic';
import { createSamplePdf, getPdfPageCount } from './pdfLogic';

describe('pdfCompressLogic', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('compresses unoptimized multi-page PDF with lossless preset and strips metadata', async () => {
    const doc = await PDFDocument.create();
    doc.setTitle('Confidential Quarter Report');
    doc.setAuthor('Jane Doe');
    doc.setSubject('Internal Financials');
    for (let i = 1; i <= 10; i += 1) {
      const page = doc.addPage([595, 842]);
      page.drawText(`Page ${i} - Repeatable Benchmark Payload Text`, { x: 40, y: 760, size: 16 });
    }
    const rawBytes = await doc.save({ useObjectStreams: false });

    const result = await compressPdfDocument(rawBytes, {
      preset: 'lossless',
      stripMetadata: true,
    });

    expect(result.usedOriginalFallback).toBe(false);
    expect(result.compressedSize).toBeLessThan(result.originalSize);
    expect(result.savedBytes).toBe(result.originalSize - result.compressedSize);
    expect(result.savedPercent).toBeGreaterThan(0);
    expect(await getPdfPageCount(result.data)).toBe(10);

    const compressedDoc = await PDFDocument.load(result.data, { updateMetadata: false });
    expect(compressedDoc.getTitle()).toBeUndefined();
    expect(compressedDoc.getAuthor()).toBeUndefined();
  });

  it('preserves document metadata when stripMetadata is false', async () => {
    const doc = await PDFDocument.create();
    doc.setTitle('Architecture Spec');
    doc.setAuthor('Toolnest');
    doc.addPage([400, 600]).drawText('Spec body', { x: 40, y: 500, size: 14 });
    const rawBytes = await doc.save({ useObjectStreams: false });

    const result = await compressPdfDocument(rawBytes, {
      preset: 'lossless',
      stripMetadata: false,
    });

    const loaded = await PDFDocument.load(result.data, { updateMetadata: false });
    expect(loaded.getTitle()).toBe('Architecture Spec');
    expect(loaded.getAuthor()).toBe('Toolnest');
  });

  it('compresses uncompressed streams with FlateDecode', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([400, 600]);
    const bigPayload = 'BT /F1 12 Tf 50 500 Td '.repeat(80);
    const rawStream = doc.context.stream(bigPayload, {});
    const ref = doc.context.register(rawStream);
    page.node.set(PDFName.of('Contents'), ref);

    const inputBytes = await doc.save({ useObjectStreams: false });
    const result = await compressPdfDocument(inputBytes, {
      preset: 'lossless',
      stripMetadata: true,
    });

    expect(result.streamsOptimized).toBeGreaterThanOrEqual(1);
    expect(result.compressedSize).toBeLessThan(result.originalSize);
  });

  it('handles interactive AcroForm flattening and preservation', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([400, 400]);
    const form = doc.getForm();
    const field = form.createTextField('username');
    field.setText('alice');
    field.addToPage(page, { x: 50, y: 300, width: 200, height: 30 });
    const inputBytes = await doc.save({ useObjectStreams: false });

    const preserved = await compressPdfDocument(inputBytes, {
      preset: 'lossless',
      stripMetadata: false,
      flattenForms: false,
    });
    const preservedDoc = await PDFDocument.load(preserved.data);
    expect(preservedDoc.getForm().getFields().length).toBe(1);

    const flattened = await compressPdfDocument(inputBytes, {
      preset: 'lossless',
      stripMetadata: true,
      flattenForms: true,
    });
    const flattenedDoc = await PDFDocument.load(flattened.data);
    expect(flattenedDoc.getForm().getFields().length).toBe(0);
  });

  it('keeps original PDF when compressed size is not smaller and no destructive option was requested', async () => {
    const samplePdf = await createSamplePdf('Compact Single Page', 1, {
      useObjectStreams: true,
    });
    const firstPass = await compressPdfDocument(samplePdf, {
      preset: 'lossless',
      stripMetadata: false,
      flattenForms: false,
    });

    const secondPass = await compressPdfDocument(firstPass.data, {
      preset: 'lossless',
      stripMetadata: false,
      flattenForms: false,
    });

    expect(secondPass.usedOriginalFallback).toBe(true);
    expect(secondPass.compressedSize).toBe(secondPass.originalSize);
    expect(secondPass.savedBytes).toBe(0);
    expect(secondPass.data).toBe(firstPass.data);
  });

  it('optimizes eligible DeviceRGB DCTDecode image streams under balanced/maximum presets when smaller', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([400, 400]);
    const largeFakeJpeg = new Uint8Array(2048).fill(0xab);
    const dict = doc.context.obj({
      Type: PDFName.of('XObject'),
      Subtype: PDFName.of('Image'),
      Width: PDFNumber.of(2400),
      Height: PDFNumber.of(1600),
      ColorSpace: PDFName.of('DeviceRGB'),
      BitsPerComponent: PDFNumber.of(8),
      Filter: PDFName.of('DCTDecode'),
      Length: PDFNumber.of(largeFakeJpeg.length),
    });
    const stream = PDFRawStream.of(dict, largeFakeJpeg);
    const imgRef = doc.context.register(stream);
    doc
      .getPage(0)
      .node.Resources()
      ?.set(PDFName.of('XObject'), doc.context.obj({ Im1: imgRef }));
    const inputBytes = await doc.save({ useObjectStreams: false });

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-jpeg');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    class MockImage {
      naturalWidth = 2400;
      naturalHeight = 1600;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal('Image', MockImage);

    const mockCtx = { drawImage: vi.fn() } as unknown as CanvasRenderingContext2D;
    const origCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toBlob: (cb: (blob: Blob | null) => void) => {
            const smallerBytes = new Uint8Array(256).fill(0xcd);
            cb({
              arrayBuffer: async () => smallerBytes.buffer,
            } as unknown as Blob);
          },
        } as unknown as HTMLCanvasElement;
      }
      return origCreateElement(tagName);
    });

    const result = await compressPdfDocument(inputBytes, {
      preset: 'maximum',
      stripMetadata: true,
    });

    expect(result.imagesOptimized).toBe(1);
    expect(result.compressedSize).toBeLessThan(result.originalSize);
  });
});
