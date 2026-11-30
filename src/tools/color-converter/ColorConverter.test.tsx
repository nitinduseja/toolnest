import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ColorConverterTool } from './index';

describe('ColorConverterTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default indigo color with HEX, RGB, HSL, and WCAG metrics', () => {
    render(<ColorConverterTool />);

    expect(screen.getByRole('heading', { name: '#635BFF' })).toBeInTheDocument();
    expect(screen.getByDisplayValue('rgb(99, 91, 255)')).toBeInTheDocument();
    expect(screen.getByText(/WCAG 2\.2 AA \/ AAA Contrast Analysis/i)).toBeInTheDocument();
    expect(screen.getByText(/Against White/i)).toBeInTheDocument();
    expect(screen.getByText(/Against Black/i)).toBeInTheDocument();
  });

  it('updates outputs when typing a new color and flags invalid input', () => {
    render(<ColorConverterTool />);

    const colorInput = screen.getByDisplayValue('#635BFF');
    fireEvent.change(colorInput, { target: { value: '#FF0000' } });

    expect(screen.getByRole('heading', { name: '#FF0000' })).toBeInTheDocument();
    expect(screen.getByDisplayValue('rgb(255, 0, 0)')).toBeInTheDocument();

    fireEvent.change(colorInput, { target: { value: 'not-a-color' } });
    expect(screen.getByText('Invalid Color')).toBeInTheDocument();
  });

  it('copies formatted color strings cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<ColorConverterTool />);

    const copyButtons = screen.getAllByRole('button', { name: 'Copy' });
    fireEvent.click(copyButtons[1]);
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith('rgb(99, 91, 255)');
  });
});
