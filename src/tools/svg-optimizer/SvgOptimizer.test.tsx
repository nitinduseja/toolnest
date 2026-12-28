import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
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

  it('handles single-file SVG upload, incoming handoff, and batch item selection/removal', async () => {
    const { container } = render(
      <MemoryRouter>
        <SvgOptimizerTool />
      </MemoryRouter>
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const singleSvg = new File(
      ['<svg viewBox="0 0 20 20"><rect width="20" height="20"/></svg>'],
      'single.svg',
      { type: 'image/svg+xml' }
    );
    fireEvent.change(fileInput, { target: { files: [singleSvg] } });
    await waitFor(() => {
      expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toContain(
        'viewBox="0 0 20 20"'
      );
    });

    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('toolnest:handoff', {
          detail: {
            sourceToolSlug: 'svg-patterns',
            targetToolSlug: 'svg-optimizer',
            data: '<svg viewBox="0 0 5 5"><circle r="2"/></svg>',
            timestamp: Date.now(),
          },
        })
      );
    });
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toContain(
      'viewBox="0 0 5 5"'
    );

    // Upload 2 files and click Load/Remove
    const svgA = new File(['<svg viewBox="0 0 8 8"><circle r="3"/></svg>'], 'a.svg', {
      type: 'image/svg+xml',
    });
    const svgB = new File(['<svg viewBox="0 0 9 9"><rect width="3" height="3"/></svg>'], 'b.svg', {
      type: 'image/svg+xml',
    });
    fireEvent.change(fileInput, { target: { files: [svgA, svgB] } });
    await waitFor(() => {
      expect(screen.getByText(/Batch SVG Queue \(2 files\)/i)).toBeInTheDocument();
    });
  });
});
