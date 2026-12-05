import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SvgOptimizerTool } from './index';

describe('SvgOptimizer Component', () => {
  it('renders sample SVG, stats bar, and controls cleanly', () => {
    render(
      <MemoryRouter>
        <SvgOptimizerTool />
      </MemoryRouter>
    );

    expect(screen.getByText('SVG Optimizer & Minifier')).toBeInTheDocument();
    expect(screen.getByText('SVG Optimized Successfully')).toBeInTheDocument();
  });

  it('shows validation prompt when cleared and restores sample on click', () => {
    render(
      <MemoryRouter>
        <SvgOptimizerTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Clear'));
    expect(
      screen.getByText(/Please provide valid SVG code containing <svg> tags\./)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText('Sample SVG'));
    expect(screen.getByText('SVG Optimized Successfully')).toBeInTheDocument();
  });

  it('toggles optimization options, copies/downloads SVG, and processes batch uploads', async () => {
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-svg');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });

    const { container } = render(
      <MemoryRouter>
        <SvgOptimizerTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Strip Comments'));
    fireEvent.click(screen.getByText('Minify Whitespace'));
    fireEvent.change(screen.getByRole('slider'), { target: { value: '1' } });
    expect(screen.getByText('1 decimals')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Optimized Code/i }));
    fireEvent.click(screen.getByRole('button', { name: /Copy SVG/i }));
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /^Download$/i }));
    expect(createObjectUrlSpy).toHaveBeenCalled();

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const svgOne = new File(['<svg viewBox="0 0 10 10"><circle r="4"/></svg>'], 'one.svg', {
      type: 'image/svg+xml',
    });
    const svgTwo = new File(
      ['<svg viewBox="0 0 10 10"><rect width="4" height="4"/></svg>'],
      'two.svg',
      {
        type: 'image/svg+xml',
      }
    );

    fireEvent.change(fileInput, { target: { files: [svgOne, svgTwo] } });
    await waitFor(() => {
      expect(screen.getByText(/Batch SVG Queue \(2 files\)/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Download All \(\.zip\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Clear Queue/i }));
    expect(screen.queryByText(/Batch SVG Queue/i)).not.toBeInTheDocument();

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });
});
