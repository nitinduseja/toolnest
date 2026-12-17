import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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

  it('updates QR size, margin, error correction level, and foreground/background colors', async () => {
    const { container } = render(<QrGeneratorTool />);
    await screen.findByAltText('Generated QR Code');

    const selects = container.querySelectorAll('select');
    expect(selects.length).toBe(3);

    fireEvent.change(selects[0], { target: { value: '600' } });
    expect(screen.getByText(/Pixel Size \(600px\)/i)).toBeInTheDocument();

    fireEvent.change(selects[1], { target: { value: '4' } });
    expect(screen.getByText(/Quiet Zone Margin \(4\)/i)).toBeInTheDocument();

    fireEvent.change(selects[2], { target: { value: 'H' } });
    expect(screen.getByText(/Error Correction \(H\)/i)).toBeInTheDocument();

    const colorInputs = container.querySelectorAll('input[type="color"]');
    fireEvent.change(colorInputs[0], { target: { value: '#112233' } });
    fireEvent.change(colorInputs[1], { target: { value: '#f5f5f5' } });
    expect(screen.getByText('#112233')).toBeInTheDocument();
    expect(screen.getByText('#f5f5f5')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByAltText('Generated QR Code')).toBeInTheDocument());
  });
});
