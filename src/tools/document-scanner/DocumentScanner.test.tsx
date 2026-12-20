import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DocumentScannerTool } from './index';
import * as filterLogic from './filterLogic';

vi.mock('./scannerDb', () => ({
  saveDocument: vi.fn().mockResolvedValue(undefined),
  listDocuments: vi.fn().mockResolvedValue([]),
  deleteDocument: vi.fn().mockResolvedValue(undefined),
}));

const mockCanvasCtx = new Proxy(
  {},
  {
    get: () => vi.fn(),
    set: () => true,
  }
) as unknown as CanvasRenderingContext2D;

describe('DocumentScannerTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCanvasCtx);
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/png;base64,SAMPLE'
    );
  });

  it('renders scanner workspace with default document title and action controls', () => {
    render(<DocumentScannerTool />);

    expect(screen.getByPlaceholderText('Document Name...')).toHaveValue('Contract Agreement Scan');
    expect(screen.getAllByRole('button', { name: 'Camera' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: 'Upload' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Export JPG' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Export PDF' })).toBeInTheDocument();
  });

  it('updates the document title and triggers Save Scan cleanly', async () => {
    render(<DocumentScannerTool />);

    const titleInput = screen.getByPlaceholderText('Document Name...');
    fireEvent.change(titleInput, { target: { value: 'Signed Invoice' } });
    expect(titleInput).toHaveValue('Signed Invoice');

    fireEvent.click(screen.getByRole('button', { name: 'Save Scan' }));
    await screen.findByText('Saved!');
  });

  it('uploads pages, duplicates/deletes thumbnails, applies filter to all, and opens modals', async () => {
    vi.spyOn(filterLogic, 'filterImageDataUrl').mockResolvedValue('data:image/png;base64,ALLFILT');
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { container } = render(<DocumentScannerTool />);

    // Upload image as new page
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['img'], 'receipt.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [file] } });
    await screen.findByAltText('Page 2');

    // Duplicate Page 1 and delete a page
    const p1Card = screen.getByAltText('Page 1').parentElement!;
    fireEvent.click(p1Card.querySelectorAll('button')[1]); // Duplicate
    await screen.findByAltText('Page 3');
    fireEvent.click(p1Card.querySelectorAll('button')[2]); // Delete Page 1

    // Apply filter to all pages
    fireEvent.click(screen.getByRole('button', { name: /Apply to all pages/i }));
    await waitFor(() => expect(filterLogic.filterImageDataUrl).toHaveBeenCalled());

    // Export JPG & open Export PDF modal
    fireEvent.click(screen.getByRole('button', { name: 'Export JPG' }));
    expect(clickSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Export PDF' }));
    expect(screen.getByText('Export Document to PDF')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    // Open History, Crop, and Sign modals cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Scan History' }));
    expect(screen.getByText('Local Scan History')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Local Scan History').parentElement!.nextElementSibling!);

    fireEvent.click(screen.getByRole('button', { name: /Sign \/ Stamp/i }));
    expect(screen.getByRole('button', { name: /Business Stamp/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Business Stamp/i }));
    fireEvent.click(screen.getByRole('button', { name: 'PAID' }));
    fireEvent.click(screen.getByRole('button', { name: /Apply to Page/i }));
    expect(screen.getByRole('button', { name: /Remove Stamp/i })).toBeInTheDocument();
  });
});
