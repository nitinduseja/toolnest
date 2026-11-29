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
});
