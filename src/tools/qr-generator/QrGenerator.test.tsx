import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QrGeneratorTool } from './index';

vi.mock('./qrLogic', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./qrLogic')>();
  return {
    ...actual,
    generateQrDataUrl: vi.fn().mockResolvedValue('data:image/png;base64,MOCKQR'),
    generateQrSvg: vi.fn().mockResolvedValue('<svg viewBox="0 0 10 10"></svg>'),
  };
});

describe('QrGeneratorTool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders default URL QR code preview and switches template forms', async () => {
    render(<QrGeneratorTool />);

    expect(screen.getByLabelText('URL or Plaintext')).toHaveValue('https://toolnest.netlify.app');
    const previewImg = await screen.findByAltText('Generated QR Code');
    expect(previewImg).toHaveAttribute('src', 'data:image/png;base64,MOCKQR');

    fireEvent.click(screen.getByRole('button', { name: /Wi-Fi Network/i }));
    expect(screen.getByText('Enter payload to render')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /URL \/ Plaintext/i }));
    await screen.findByAltText('Generated QR Code');
  });

  it('copies SVG markup cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<QrGeneratorTool />);

    await screen.findByAltText('Generated QR Code');
    fireEvent.click(screen.getByRole('button', { name: /Copy SVG/i }));

    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith('<svg viewBox="0 0 10 10"></svg>');
  });
});
