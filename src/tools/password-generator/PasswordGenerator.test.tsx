import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PasswordGeneratorTool } from './index';

describe('PasswordGeneratorTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default 16-char password, entropy meter, and toggles passphrase mode', () => {
    render(<PasswordGeneratorTool />);

    expect(screen.getByText('Primary Generated Password')).toBeInTheDocument();
    expect(screen.getByText('16 characters')).toBeInTheDocument();
    expect(screen.getByText(/bits entropy/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Passphrase' }));
    expect(screen.getByText('Primary Generated Passphrase')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Generate new'));
    expect(screen.getByText('Primary Generated Passphrase')).toBeInTheDocument();
  });

  it('generates batch results and copies all passwords cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<PasswordGeneratorTool />);

    fireEvent.click(screen.getByRole('button', { name: '5' }));
    expect(screen.getByText('Batch Results (5)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Copy All/i }));
    await screen.findByText('All Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('updates password length, character options, and passphrase controls in PasswordControls', () => {
    const { container } = render(<PasswordGeneratorTool />);

    const slider = container.querySelector('input[type="range"]')!;
    fireEvent.change(slider, { target: { value: '24' } });
    expect(screen.getByText('24 characters')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Symbols/i));
    fireEvent.click(screen.getByLabelText(/Numbers/i));
    fireEvent.click(screen.getByLabelText(/Avoid Ambiguous/i));

    fireEvent.click(screen.getByRole('button', { name: 'Passphrase' }));
    const wordSlider = container.querySelector('input[type="range"]')!;
    fireEvent.change(wordSlider, { target: { value: '6' } });
    expect(screen.getByText('6 words')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Underscore/i }));
    fireEvent.click(screen.getByLabelText(/Capitalize Words/i));
    fireEvent.click(screen.getByLabelText(/Add Number/i));
  });
});
