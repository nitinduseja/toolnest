import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Base64Tool } from './index';

describe('Base64Tool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default sample input and encodes to Base64', () => {
    render(<Base64Tool />);

    const input = screen.getByPlaceholderText('Enter text to encode...');
    expect(input).toHaveValue('Toolnest: Useful tools. One workspace.');
    expect(screen.getByPlaceholderText('Result will appear here...')).toHaveValue(
      'VG9vbG5lc3Q6IFVzZWZ1bCB0b29scy4gT25lIHdvcmtzcGFjZS4='
    );
  });

  it('switches to Decode mode and decodes valid Base64', () => {
    render(<Base64Tool />);

    fireEvent.click(screen.getByRole('button', { name: /Decode \(Base64/i }));
    const input = screen.getByPlaceholderText('Paste Base64 string to decode...');
    fireEvent.change(input, { target: { value: 'SGVsbG8gd29ybGQ=' } });

    expect(screen.getByPlaceholderText('Result will appear here...')).toHaveValue('Hello world');
  });

  it('displays error message when decoding invalid Base64', () => {
    render(<Base64Tool />);

    fireEvent.click(screen.getByRole('button', { name: /Decode \(Base64/i }));
    const input = screen.getByPlaceholderText('Paste Base64 string to decode...');
    fireEvent.change(input, { target: { value: '@@@' } });

    expect(screen.getByText(/invalid/i)).toBeInTheDocument();
  });

  it('swaps mode/content and clears input', () => {
    render(<Base64Tool />);

    fireEvent.click(screen.getByTitle('Swap Input & Output'));
    expect(screen.getByPlaceholderText('Paste Base64 string to decode...')).toHaveValue(
      'VG9vbG5lc3Q6IFVzZWZ1bCB0b29scy4gT25lIHdvcmtzcGFjZS4='
    );
    expect(screen.getByPlaceholderText('Result will appear here...')).toHaveValue(
      'Toolnest: Useful tools. One workspace.'
    );

    fireEvent.click(screen.getByTitle('Clear Input'));
    expect(screen.getByPlaceholderText('Paste Base64 string to decode...')).toHaveValue('');
  });

  it('copies encoded output to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<Base64Tool />);

    fireEvent.click(screen.getByRole('button', { name: /Copy Result/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith('VG9vbG5lc3Q6IFVzZWZ1bCB0b29scy4gT25lIHdvcmtzcGFjZS4=');
  });
});
