import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UnitConverterTool } from './index';

describe('UnitConverterTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('converts default km to m, swaps units, and switches category to Data Storage', () => {
    render(<UnitConverterTool />);

    const resultInput = screen.getByDisplayValue('1000');
    expect(resultInput).toHaveAttribute('readonly');

    fireEvent.click(screen.getByTitle('Swap Units'));
    expect(screen.getByDisplayValue('0.001')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Data Storage' }));
    expect(screen.getByText('Binary vs Decimal Storage:')).toBeInTheDocument();
  });

  it('copies converted result cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<UnitConverterTool />);

    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '2.5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith('2500');
  });
});
