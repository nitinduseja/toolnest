import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { NumberBaseConverterTool } from './index';

describe('NumberBaseConverterTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('converts decimal input across bases and flips bits interactively', () => {
    render(<NumberBaseConverterTool />);

    expect(screen.getByLabelText('Number Input')).toHaveValue('255');
    expect(screen.getByText('1111 1111')).toBeInTheDocument();
    expect(screen.getByText('0xFF')).toBeInTheDocument();
    expect(screen.getByText('-1')).toBeInTheDocument();

    // Flip LSB (bit 0) -> 254
    fireEvent.click(screen.getByRole('button', { name: 'Toggle bit 0' }));
    expect(screen.getByLabelText('Number Input')).toHaveValue('254');

    // Switch to hex base, uppercase off, clear & sample
    fireEvent.click(screen.getByRole('button', { name: 'HEX (16)' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Uppercase Hex/i }));
    fireEvent.click(screen.getByTitle('Clear input'));
    expect(screen.getByText(/Enter a number to convert/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(screen.getByLabelText('Number Input')).toHaveValue('42026');
  });

  it('copies converted base values and changes register width & custom base', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<NumberBaseConverterTool />);

    fireEvent.click(screen.getByRole('button', { name: '16-bit' }));
    fireEvent.change(screen.getByLabelText('Custom Target Base'), { target: { value: '36' } });
    expect(screen.getByText('Custom (Base 36)')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy Hexadecimal (Base 16)' }));
    });
    expect(writeText).toHaveBeenCalledWith('FF');
  });

  it('switches to Bitwise Calculator and computes operations including unary NOT', () => {
    render(<NumberBaseConverterTool />);

    fireEvent.click(screen.getByRole('button', { name: 'Bitwise Calculator' }));
    expect(screen.getByLabelText('Operand A')).toHaveValue('0b11001010');

    // 0b11001010 & 0b10101100 = 0b10001000 = 0x88
    expect(screen.getByText('0x88')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /XOR/i }));
    expect(screen.getByText('0x66')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /NOT/i }));
    expect(screen.getByLabelText('Operand B')).toBeDisabled();
    expect(screen.getByText('0x35')).toBeInTheDocument();

    // Error state on bad operand
    fireEvent.change(screen.getByLabelText('Operand A'), { target: { value: '99' } });
    expect(screen.getByText(/Operand A:/i)).toBeInTheDocument();
  });
});
