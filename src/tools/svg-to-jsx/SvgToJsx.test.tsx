import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SvgToJsxTool } from './index';

describe('SvgToJsx Component', () => {
  it('generates TypeScript React component from sample SVG and updates options', () => {
    render(
      <MemoryRouter>
        <SvgToJsxTool />
      </MemoryRouter>
    );

    const nameInput = screen.getByLabelText('Component Name:');
    fireEvent.change(nameInput, { target: { value: 'LockBadgeIcon' } });
    expect(screen.getByDisplayValue('LockBadgeIcon')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('TypeScript Props'));
    expect(screen.getAllByText(/LockBadgeIcon/).length).toBeGreaterThan(0);
  });

  it('copies generated JSX component code cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <SvgToJsxTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/Copy/i));
    await screen.findByText(/Copied/i);
    expect(writeText).toHaveBeenCalled();
  });

  it('toggles forwardRef, dimension options, sample, clear, and download', () => {
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-jsx');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    render(
      <MemoryRouter>
        <SvgToJsxTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByLabelText('forwardRef'));
    fireEvent.click(screen.getByLabelText('Remove Width/Height'));
    fireEvent.click(screen.getByLabelText('Icon Size (1em)'));
    fireEvent.click(screen.getByTitle('Download TSX/JSX file'));
    expect(createObjectUrlSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Clear SVG'));
    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(screen.getByText(/Copy JSX/i)).toBeInTheDocument();

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });
});
