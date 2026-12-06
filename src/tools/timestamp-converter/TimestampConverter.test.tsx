import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { TimestampConverterTool } from './index';

describe('TimestampConverter Component', () => {
  it('renders live Unix epoch, switches unit modes, and shows error for bad input', () => {
    render(<TimestampConverterTool />);
    expect(screen.getByText('Current Unix Epoch')).toBeInTheDocument();
    expect(screen.getByText('Seconds (10 digits)')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Milliseconds (13 digits)'));
    const input = screen.getByPlaceholderText('e.g. 1700000000');
    fireEvent.change(input, { target: { value: 'invalid-epoch' } });
    expect(screen.getByText(/valid numeric/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Reset to Current Time'));
    expect(screen.queryByText(/valid numeric/i)).not.toBeInTheDocument();
  });

  it('converts ISO date strings back to Unix timestamp and copies formatted dates', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<TimestampConverterTool />);

    const isoField = screen.getByPlaceholderText(/2026-10-25T12:00:00Z/i);
    fireEvent.change(isoField, { target: { value: '2026-10-25T12:00:00Z' } });
    expect((screen.getByPlaceholderText('e.g. 1700000000') as HTMLInputElement).value).toBe(
      String(Math.floor(Date.parse('2026-10-25T12:00:00Z') / 1000))
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy ISO/i }));
    });
    expect(writeText).toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy UTC/i }));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Copy Local/i }));
    });
    expect(writeText).toHaveBeenCalledTimes(3);
  });
});
