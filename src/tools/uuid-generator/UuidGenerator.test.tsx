import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UuidGeneratorTool } from './index';

describe('UuidGenerator Component', () => {
  it('renders ID type tabs and switches to NanoID and ULID', () => {
    render(<UuidGeneratorTool />);
    expect(screen.getByText('UUID v4')).toBeInTheDocument();
    expect(screen.getByText('UUID v7')).toBeInTheDocument();

    fireEvent.click(screen.getByText('NanoID'));
    expect(screen.getByText('Length:')).toBeInTheDocument();

    fireEvent.click(screen.getByText('ULID'));
    expect(screen.getByText('Regenerate')).toBeInTheDocument();
  });

  it('copies generated batch to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<UuidGeneratorTool />);

    fireEvent.click(screen.getByText('Copy All'));
    await screen.findByText('Copied All');
    expect(writeText).toHaveBeenCalled();
  });

  it('updates count, format, uppercase, no-hyphens, NanoID length, and regenerates', () => {
    render(<UuidGeneratorTool />);

    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[0], { target: { value: '10' } });
    fireEvent.change(selects[1], { target: { value: 'json' } });

    fireEvent.click(screen.getByLabelText('Uppercase'));
    fireEvent.click(screen.getByLabelText('No Hyphens'));

    fireEvent.click(screen.getByText('NanoID'));
    const lengthInput = screen.getByRole('spinbutton');
    fireEvent.change(lengthInput, { target: { value: '16' } });

    fireEvent.click(screen.getByText('Regenerate'));
    expect(screen.getByRole('button', { name: /Copy All/i })).toBeInTheDocument();
  });
});
