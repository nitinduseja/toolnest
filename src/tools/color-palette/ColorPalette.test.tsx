import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ColorPaletteTool } from './index';

describe('ColorPaletteTool Component', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('renders the header and default Image tab with upload zone', () => {
    render(<ColorPaletteTool />);

    expect(screen.getByText('Color Palette & Contrast Studio')).toBeInTheDocument();
    expect(screen.getByText('Upload or drag an image here')).toBeInTheDocument();
  });

  it('switches between Image and Harmonies tabs', () => {
    render(<ColorPaletteTool />);

    const harmoniesTab = screen.getByRole('button', { name: /harmonies/i });
    fireEvent.click(harmoniesTab);

    expect(screen.getAllByText('Base Color').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Triadic')).toBeInTheDocument();
    expect(screen.getByText('Complementary')).toBeInTheDocument();
  });

  it('applies sample presets and renders extracted swatches', () => {
    render(<ColorPaletteTool />);

    const sampleButton = screen.getByText('Sunset Glow');
    fireEvent.click(sampleButton);

    // Should display swatches
    const hexCodes = screen.getAllByText(/^#[0-9A-F]{6}$/i);
    expect(hexCodes.length).toBeGreaterThan(0);
  });

  it('opens and closes export modal', () => {
    render(<ColorPaletteTool />);

    const exportBtn = screen.getByRole('button', { name: /export/i });
    fireEvent.click(exportBtn);

    expect(screen.getByText('Export Color Palette')).toBeInTheDocument();
    expect(screen.getByText('Download SVG')).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: /close export modal/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByText('Export Color Palette')).not.toBeInTheDocument();
  });

  it('extracts palette from uploaded image, changes palette size, and copies swatch hex', async () => {
    let createdImg: {
      onload: (() => void) | null;
      width: number;
      height: number;
      src: string;
    } | null = null;
    vi.spyOn(globalThis, 'Image').mockImplementation(function MockImg() {
      const img = {
        width: 400,
        height: 200,
        crossOrigin: '',
        onload: null as (() => void) | null,
        set src(_v: string) {},
      };
      createdImg = img;
      return img as unknown as HTMLImageElement;
    });
    const ctx = {
      drawImage: vi.fn(),
      getImageData: vi.fn(() => ({
        width: 300,
        height: 150,
        data: new Uint8ClampedArray(300 * 150 * 4).fill(200),
      })),
    } as unknown as CanvasRenderingContext2D;
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);

    const { container } = render(<ColorPaletteTool />);
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const imgFile = new File(['pngdata'], 'photo.png', { type: 'image/png' });

    fireEvent.change(fileInput, { target: { files: [imgFile] } });
    await screen.findByText('Image loaded successfully');

    expect(createdImg).not.toBeNull();
    act(() => {
      createdImg!.onload?.();
    });

    await waitFor(() => expect(ctx.getImageData).toHaveBeenCalled());

    fireEvent.click(screen.getByRole('button', { name: '8' }));
    act(() => {
      createdImg!.onload?.();
    });

    const hexElements = screen.getAllByText(/^#[0-9A-F]{6}$/i);
    fireEvent.click(hexElements[0]);
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    vi.restoreAllMocks();
  });

  it('switches harmony modes, updates base hex color, and copies harmonic swatches', () => {
    render(<ColorPaletteTool />);
    fireEvent.click(screen.getByRole('button', { name: /harmonies/i }));

    const hexInput = screen.getByLabelText('Base Color') as HTMLInputElement;
    fireEvent.change(hexInput, { target: { value: '#10b981' } });
    fireEvent.click(screen.getByTitle('Set base #f59e0b'));
    fireEvent.click(screen.getByRole('button', { name: /Analogous/i }));
    fireEvent.click(screen.getByRole('button', { name: /Monochromatic/i }));

    const swatches = screen.getAllByTitle('Copy Hex');
    fireEvent.click(swatches[0]);
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('switches export formats, copies snippet, and downloads SVG in PaletteExportModal', () => {
    const createObjectUrl = URL.createObjectURL;
    const revokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:palette-svg');
    URL.revokeObjectURL = vi.fn();

    render(<ColorPaletteTool />);
    fireEvent.click(screen.getByTitle('Export Palette'));

    fireEvent.click(screen.getByRole('button', { name: 'tailwind' }));
    expect(screen.getByText(/colors:/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'json' }));
    expect(screen.getByText(/^\[/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'css' }));
    fireEvent.click(screen.getByRole('button', { name: /Copy Code/i }));
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Download SVG/i }));
    expect(URL.createObjectURL).toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText('Close export modal'));
    URL.createObjectURL = createObjectUrl;
    URL.revokeObjectURL = revokeObjectUrl;
  });
});
