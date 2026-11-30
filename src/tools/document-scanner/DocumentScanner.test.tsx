import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DocumentScannerTool } from './index';

vi.mock('./scannerDb', () => ({
  saveDocument: vi.fn().mockResolvedValue(undefined),
  getAllDocuments: vi.fn().mockResolvedValue([]),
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
});
