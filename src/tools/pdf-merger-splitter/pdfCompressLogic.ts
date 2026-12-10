/**
 * Pure domain logic for client-side PDF compression and structural optimization.
 * Combines object-stream packing, unused object pruning, max-level Flate compression,
 * optional metadata/form cleanup, and optional browser canvas JPEG recompression.
 */
import {
  PDFDocument,
  PDFDict,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  decodePDFRawStream,
} from 'pdf-lib';
import { zlibSync } from 'fflate';

export type PdfCompressionPreset = 'lossless' | 'balanced' | 'maximum';

export interface PdfCompressionOptions {
  preset: PdfCompressionPreset;
  stripMetadata?: boolean;
  flattenForms?: boolean;
}

export interface PdfCompressionResult {
  data: Uint8Array;
  originalSize: number;
  compressedSize: number;
  savedBytes: number;
  savedPercent: number;
  usedOriginalFallback: boolean;
  streamsOptimized: number;
  imagesOptimized: number;
}

const IMAGE_PRESET_SETTINGS: Record<
  Exclude<PdfCompressionPreset, 'lossless'>,
  { maxDimension: number; quality: number }
> = {
  balanced: { maxDimension: 1800, quality: 0.72 },
  maximum: { maxDimension: 1200, quality: 0.48 },
};

function copyDocumentMetadata(srcDoc: PDFDocument, destDoc: PDFDocument): void {
  const title = srcDoc.getTitle();
  const author = srcDoc.getAuthor();
  const subject = srcDoc.getSubject();
  const keywords = srcDoc.getKeywords();
  const creator = srcDoc.getCreator();
  const producer = srcDoc.getProducer();
  const created = srcDoc.getCreationDate();
  const modified = srcDoc.getModificationDate();

  if (title) destDoc.setTitle(title);
  if (author) destDoc.setAuthor(author);
  if (subject) destDoc.setSubject(subject);
  if (keywords) destDoc.setKeywords(keywords.split(',').map((k) => k.trim()));
  if (creator) destDoc.setCreator(creator);
  if (producer) destDoc.setProducer(producer);
  if (created) destDoc.setCreationDate(created);
  if (modified) destDoc.setModificationDate(modified);
}

function stripDocumentMetadata(doc: PDFDocument): void {
  const infoRef = doc.context.trailerInfo.Info;
  if (infoRef instanceof PDFRef) {
    doc.context.delete(infoRef);
  }
  delete doc.context.trailerInfo.Info;
  doc.catalog.delete(PDFName.of('Metadata'));
}

function tryFlattenForms(doc: PDFDocument): void {
  try {
    doc.getForm().flatten();
  } catch {
    // Document may not define interactive AcroForm fields cleanly; skip safely.
  }
}

function hasInteractiveFields(doc: PDFDocument): boolean {
  try {
    return doc.getForm().getFields().length > 0;
  } catch {
    return false;
  }
}

async function rebuildCleanDocument(
  srcDoc: PDFDocument,
  options: PdfCompressionOptions
): Promise<PDFDocument> {
  if (options.flattenForms) {
    tryFlattenForms(srcDoc);
  } else if (hasInteractiveFields(srcDoc)) {
    if (options.stripMetadata) {
      stripDocumentMetadata(srcDoc);
    }
    return srcDoc;
  }

  const cleanDoc = await PDFDocument.create({ updateMetadata: !options.stripMetadata });
  const copiedPages = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
  for (const page of copiedPages) {
    cleanDoc.addPage(page);
  }

  if (options.stripMetadata) {
    stripDocumentMetadata(cleanDoc);
  } else {
    copyDocumentMetadata(srcDoc, cleanDoc);
  }
  return cleanDoc;
}

function isSkippableStream(dict: PDFDict, byteLength: number): boolean {
  if (byteLength < 32 || dict.has(PDFName.of('DecodeParms'))) return true;
  const type = dict.lookup(PDFName.of('Type'));
  return type === PDFName.of('XRef') || type === PDFName.of('ObjStm');
}

function optimizeFlateStream(doc: PDFDocument, ref: PDFRef, rawStream: PDFRawStream): boolean {
  const { dict, contents } = rawStream;
  if (isSkippableStream(dict, contents.length)) return false;

  const filter = dict.lookup(PDFName.of('Filter'));
  let uncompressed: Uint8Array;

  if (!filter) {
    uncompressed = contents;
  } else if (filter === PDFName.of('FlateDecode')) {
    try {
      uncompressed = decodePDFRawStream(rawStream).decode();
    } catch {
      return false;
    }
  } else {
    return false;
  }

  const deflated = zlibSync(uncompressed, { level: 9 });
  if (deflated.length >= contents.length) return false;

  const newDict = dict.clone(doc.context);
  newDict.set(PDFName.of('Filter'), PDFName.of('FlateDecode'));
  newDict.set(PDFName.of('Length'), PDFNumber.of(deflated.length));
  doc.context.assign(ref, PDFRawStream.of(newDict, deflated));
  return true;
}

function isEligibleJpeg(dict: PDFDict): boolean {
  if (dict.lookup(PDFName.of('Subtype')) !== PDFName.of('Image')) return false;
  if (dict.lookup(PDFName.of('Filter')) !== PDFName.of('DCTDecode')) return false;
  if (
    dict.has(PDFName.of('DecodeParms')) ||
    dict.has(PDFName.of('SMask')) ||
    dict.has(PDFName.of('Mask'))
  ) {
    return false;
  }
  const colorSpace = dict.lookup(PDFName.of('ColorSpace'));
  return colorSpace === PDFName.of('DeviceRGB') || colorSpace === PDFName.of('DeviceGray');
}

async function reencodeJpegBytes(
  jpegBytes: Uint8Array,
  preset: Exclude<PdfCompressionPreset, 'lossless'>
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return null;
  if (typeof URL.createObjectURL !== 'function') return null;

  const { maxDimension, quality } = IMAGE_PRESET_SETTINGS[preset];
  const blobUrl = URL.createObjectURL(
    new Blob([new Uint8Array(jpegBytes)], { type: 'image/jpeg' })
  );

  try {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = blobUrl;
    });
    if (!img || !img.naturalWidth || !img.naturalHeight) return null;

    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, width, height);
    const outBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality)
    );
    if (!outBlob) return null;

    return { bytes: new Uint8Array(await outBlob.arrayBuffer()), width, height };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

interface JpegOptimizationTarget {
  ref: PDFRef;
  rawStream: PDFRawStream;
  preset: Exclude<PdfCompressionPreset, 'lossless'>;
}

async function optimizeJpegStream(
  doc: PDFDocument,
  { ref, rawStream, preset }: JpegOptimizationTarget
): Promise<boolean> {
  const { dict, contents } = rawStream;
  if (!isEligibleJpeg(dict)) return false;

  const reencoded = await reencodeJpegBytes(contents, preset);
  if (!reencoded || reencoded.bytes.length >= contents.length) return false;

  const newDict = dict.clone(doc.context);
  newDict.set(PDFName.of('Width'), PDFNumber.of(reencoded.width));
  newDict.set(PDFName.of('Height'), PDFNumber.of(reencoded.height));
  newDict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
  newDict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
  newDict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
  newDict.set(PDFName.of('Length'), PDFNumber.of(reencoded.bytes.length));
  doc.context.assign(ref, PDFRawStream.of(newDict, reencoded.bytes));
  return true;
}

export async function compressPdfDocument(
  docData: Uint8Array,
  options: PdfCompressionOptions
): Promise<PdfCompressionResult> {
  const srcDoc = await PDFDocument.load(docData, {
    ignoreEncryption: true,
    updateMetadata: !options.stripMetadata,
  });
  const workingDoc = await rebuildCleanDocument(srcDoc, options);

  let streamsOptimized = 0;
  let imagesOptimized = 0;

  for (const [ref, obj] of workingDoc.context.enumerateIndirectObjects()) {
    if (!(obj instanceof PDFRawStream)) continue;
    if (
      options.preset !== 'lossless' &&
      (await optimizeJpegStream(workingDoc, { ref, rawStream: obj, preset: options.preset }))
    ) {
      imagesOptimized += 1;
      continue;
    }
    if (optimizeFlateStream(workingDoc, ref, obj)) {
      streamsOptimized += 1;
    }
  }

  const outputBytes = await workingDoc.save({
    useObjectStreams: true,
    updateFieldAppearances: false,
  });

  const keepFallback =
    outputBytes.length >= docData.length && !options.stripMetadata && !options.flattenForms;
  const finalBytes = keepFallback ? docData : outputBytes;
  const savedBytes = Math.max(0, docData.length - finalBytes.length);
  const savedPercent = docData.length > 0 ? (savedBytes / docData.length) * 100 : 0;

  return {
    data: finalBytes,
    originalSize: docData.length,
    compressedSize: finalBytes.length,
    savedBytes,
    savedPercent,
    usedOriginalFallback: keepFallback,
    streamsOptimized: keepFallback ? 0 : streamsOptimized,
    imagesOptimized: keepFallback ? 0 : imagesOptimized,
  };
}
