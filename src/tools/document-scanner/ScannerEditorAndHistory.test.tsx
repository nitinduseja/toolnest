import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ScanHistoryModal } from './ScanHistoryModal';
import { PageEditorCanvas } from './PageEditorCanvas';
import { ExportPdfModal } from './ExportPdfModal';
import * as scannerDb from './scannerDb';
import * as filterLogic from './filterLogic';
import * as ocrLogic from './ocrLogic';
import * as pdfExportLogic from './pdfExportLogic';
import * as clipboard from '@/lib/clipboard';
import type { SavedScanDocument, ScannedPageItem } from './scannerDb';

function makePage(overrides: Partial<ScannedPageItem> = {}): ScannedPageItem {
  return {
    id: 'page-1',
    originalDataUrl: 'data:image/png;base64,ORIG',
    processedDataUrl: 'data:image/png;base64,PROC',
    rotation: 0,
    filter: 'original',
    brightness: 100,
    contrast: 100,
    ...overrides,
  };
}

describe('ScanHistoryModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders empty state and supports selecting and deleting saved scans', async () => {
    const doc: SavedScanDocument = {
      id: 'doc-1',
      title: 'Passport Scan',
      createdAt: 1000,
      updatedAt: 2000,
      pages: [makePage()],
    };
    const listSpy = vi.spyOn(scannerDb, 'listDocuments').mockResolvedValueOnce([]);
    const delSpy = vi.spyOn(scannerDb, 'deleteDocument').mockResolvedValue(undefined);
    const onClose = vi.fn();
    const onSelectDocument = vi.fn();

    const { rerender, container } = render(
      <ScanHistoryModal isOpen={false} onClose={onClose} onSelectDocument={onSelectDocument} />
    );
    expect(container.firstChild).toBeNull();

    rerender(<ScanHistoryModal isOpen onClose={onClose} onSelectDocument={onSelectDocument} />);
    await screen.findByText('No saved scan documents found');

    listSpy.mockResolvedValueOnce([doc]);
    rerender(
      <ScanHistoryModal isOpen={false} onClose={onClose} onSelectDocument={onSelectDocument} />
    );
    rerender(<ScanHistoryModal isOpen onClose={onClose} onSelectDocument={onSelectDocument} />);
    await screen.findByText('Passport Scan');

    fireEvent.click(screen.getByTitle('Delete from history'));
    await waitFor(() => expect(delSpy).toHaveBeenCalledWith('doc-1'));
    expect(screen.queryByText('Passport Scan')).not.toBeInTheDocument();

    listSpy.mockResolvedValueOnce([doc]);
    rerender(
      <ScanHistoryModal isOpen={false} onClose={onClose} onSelectDocument={onSelectDocument} />
    );
    rerender(<ScanHistoryModal isOpen onClose={onClose} onSelectDocument={onSelectDocument} />);
    await screen.findByText('Passport Scan');

    fireEvent.click(screen.getByText('Passport Scan'));
    expect(onSelectDocument).toHaveBeenCalledWith(doc);
    expect(onClose).toHaveBeenCalled();
  });
});

describe('PageEditorCanvas', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('applies filters, rotates, extracts OCR text, copies OCR, and removes stamps', async () => {
    vi.spyOn(filterLogic, 'filterImageDataUrl').mockResolvedValue('data:image/png;base64,FILTERED');
    vi.spyOn(filterLogic, 'rotateDataUrl').mockResolvedValue('data:image/png;base64,ROTATED');
    vi.spyOn(ocrLogic, 'performOcr').mockImplementation(async (_src, _lang, onProgress) => {
      onProgress?.(75);
      return { text: 'Invoice #104', words: [{ text: 'Invoice', x0: 0, y0: 0, x1: 10, y1: 10 }] };
    });
    const copySpy = vi.spyOn(clipboard, 'copyToClipboard').mockResolvedValue(true);

    const onUpdatePage = vi.fn();
    const onOpenCrop = vi.fn();
    const onOpenSign = vi.fn();
    const onApplyFilterToAll = vi.fn();

    const page = makePage({
      ocrText: 'Existing OCR',
      ocrWords: [{ text: 'Existing', x0: 0, y0: 0, x1: 5, y1: 5 }],
      signatureStamp: {
        dataUrl: 'data:image/png;base64,SIG',
        xPercent: 20,
        yPercent: 30,
        scale: 1,
      },
    });

    render(
      <PageEditorCanvas
        page={page}
        onUpdatePage={onUpdatePage}
        onOpenCrop={onOpenCrop}
        onOpenSign={onOpenSign}
        onApplyFilterToAll={onApplyFilterToAll}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Magic Color' }));
    await waitFor(() =>
      expect(onUpdatePage).toHaveBeenCalledWith({
        filter: 'magic',
        processedDataUrl: 'data:image/png;base64,FILTERED',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Apply to all pages/i }));
    expect(onApplyFilterToAll).toHaveBeenCalledWith('original');

    fireEvent.click(screen.getByRole('button', { name: /Rotate 90°/i }));
    await waitFor(() =>
      expect(onUpdatePage).toHaveBeenCalledWith(expect.objectContaining({ rotation: 90 }))
    );

    fireEvent.click(screen.getByRole('button', { name: /Crop \/ Warp/i }));
    expect(onOpenCrop).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Sign \/ Stamp/i }));
    expect(onOpenSign).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Remove Stamp/i }));
    expect(onUpdatePage).toHaveBeenCalledWith({
      signatureStamp: undefined,
      signatureDataUrl: undefined,
    });

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'fra' } });
    fireEvent.click(screen.getByRole('button', { name: /Extract/i }));
    await waitFor(() =>
      expect(onUpdatePage).toHaveBeenCalledWith({
        ocrText: 'Invoice #104',
        ocrWords: [{ text: 'Invoice', x0: 0, y0: 0, x1: 10, y1: 10 }],
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Copy Text/i }));
    await waitFor(() => expect(copySpy).toHaveBeenCalledWith('Existing OCR'));
  });
});

describe('ExportPdfModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('configures filename, page size, watermark, and exports PDF cleanly', async () => {
    const exportSpy = vi
      .spyOn(pdfExportLogic, 'exportScannedPagesToPdf')
      .mockResolvedValue(new Uint8Array([1, 2, 3]));
    const downloadSpy = vi.spyOn(pdfExportLogic, 'downloadPdfBytes').mockImplementation(() => {});
    const onClose = vi.fn();

    const { container, rerender } = render(
      <ExportPdfModal
        isOpen={false}
        pages={[makePage()]}
        defaultTitle="Contract Scan"
        onClose={onClose}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <ExportPdfModal isOpen pages={[makePage()]} defaultTitle="Contract Scan" onClose={onClose} />
    );

    const titleInput = screen.getByDisplayValue('Contract Scan');
    fireEvent.change(titleInput, { target: { value: 'Final Contract' } });
    fireEvent.click(screen.getByRole('button', { name: 'Fit Scan Aspect' }));
    fireEvent.change(screen.getByPlaceholderText(/CONFIDENTIAL, DRAFT/i), {
      target: { value: 'CONFIDENTIAL' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Download PDF/i }));
    await waitFor(() =>
      expect(exportSpy).toHaveBeenCalledWith([expect.objectContaining({ id: 'page-1' })], {
        title: 'Final Contract',
        pageSize: 'fit',
        watermarkText: 'CONFIDENTIAL',
      })
    );
    expect(downloadSpy).toHaveBeenCalledWith(expect.any(Uint8Array), 'Final_Contract.pdf');
    expect(onClose).toHaveBeenCalled();
  });
});
