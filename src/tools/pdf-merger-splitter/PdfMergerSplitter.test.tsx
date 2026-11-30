import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PdfMergerSplitterTool } from './index';

describe('PdfMergerSplitterTool', () => {
  it('renders empty merge and split tabs and loads sample PDFs', async () => {
    render(<PdfMergerSplitterTool />);

    expect(screen.getByText(/100% Client-Side PDF Engine/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Merge Documents \(0\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Load Samples/i }));
    await screen.findByRole('button', { name: /Merge Documents \(2\)/i });

    fireEvent.click(screen.getByRole('button', { name: /Split \/ Extract \/ Rotate/i }));
    expect(screen.getByText(/Sample-Report-6Pages\.pdf/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('button', { name: /Merge Documents \(0\)/i })).toBeInTheDocument();
  });
});
