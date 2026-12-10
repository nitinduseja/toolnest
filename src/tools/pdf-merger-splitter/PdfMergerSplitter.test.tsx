import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PdfMergerSplitterTool } from './index';
import { PdfDropZone } from './PdfDropZone';
import { PdfCompressView } from './PdfCompressView';
import * as pdfLogic from './pdfLogic';

describe('PdfMergerSplitterTool', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders merge, split, and compress tabs and supports sample compression workflow', async () => {
    const downloadSpy = vi.spyOn(pdfLogic, 'downloadPdfBytes').mockImplementation(() => {});

    render(<PdfMergerSplitterTool />);

    expect(screen.getByText(/100% Client-Side PDF Engine/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Merge Documents \(0\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Compress PDF/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Load Samples/i }));
    await screen.findByRole('button', { name: /Merge Documents \(2\)/i });

    // Exercise merge queue reorder + merge download
    fireEvent.click(screen.getAllByTitle('Move down')[0]);
    fireEvent.click(screen.getByRole('button', { name: /Merge & Download/i }));
    await waitFor(() => expect(downloadSpy).toHaveBeenCalledTimes(1));

    // Exercise split / extract / rotate presets & actions
    fireEvent.click(screen.getByRole('button', { name: /Split \/ Extract \/ Rotate/i }));
    expect(screen.getByText(/Sample-Report-6Pages\.pdf/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Odd Pages' }));
    fireEvent.click(screen.getByRole('button', { name: /Extract & Download/i }));
    await waitFor(() => expect(downloadSpy).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByRole('button', { name: /Rotate Pages/i }));
    fireEvent.click(screen.getByRole('button', { name: '+180°' }));
    fireEvent.click(screen.getByRole('button', { name: /Rotate & Download/i }));
    await waitFor(() => expect(downloadSpy).toHaveBeenCalledTimes(3));

    // Exercise compress tab
    fireEvent.click(screen.getByRole('button', { name: /Compress PDF/i }));
    expect(screen.getByText(/Sample-Report-Unoptimized\.pdf/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Optimize & Compress/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Download Compressed PDF/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Download Compressed PDF/i }));
    expect(downloadSpy).toHaveBeenCalledTimes(4);

    // Changing preset clears stale compression result
    fireEvent.click(screen.getByRole('button', { name: /Balanced/i }));
    expect(
      screen.queryByRole('button', { name: /Download Compressed PDF/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    fireEvent.click(screen.getByRole('button', { name: /Merge Documents \(0\)/i }));
    expect(screen.getByText(/Add PDF files to merge/i)).toBeInTheDocument();
  });

  it('filters PDF files on drop and file input selection in PdfDropZone', () => {
    const onFilesSelected = vi.fn();
    const { container } = render(
      <PdfDropZone onFilesSelected={onFilesSelected} multiple={false} label="Custom Drop Label" />
    );

    const pdfFile = new File(['%PDF-1.4'], 'doc.pdf', { type: 'application/pdf' });
    const txtFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [txtFile, pdfFile] } });
    expect(onFilesSelected).toHaveBeenCalledWith([pdfFile]);

    const dropzone = screen.getByText('Custom Drop Label').closest('div')!.parentElement!;
    fireEvent.dragOver(dropzone);
    fireEvent.drop(dropzone, { dataTransfer: { files: [pdfFile, txtFile] } });
    expect(onFilesSelected).toHaveBeenCalledTimes(2);
  });

  it('shows error banner in PdfCompressView when invalid PDF bytes fail to compress', async () => {
    render(
      <PdfCompressView
        file={{
          id: 'bad',
          name: 'corrupt.pdf',
          size: 10,
          pageCount: 1,
          data: new Uint8Array([1, 2, 3, 4]),
        }}
        onClear={() => {}}
      />
    );

    fireEvent.click(screen.getByLabelText(/Flatten interactive form fields/i));
    fireEvent.click(screen.getByRole('button', { name: /Optimize & Compress/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });
});
