import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ImageCompressorTool } from './index';
import { ImageDropZone } from './ImageDropZone';
import * as compressorLogic from './compressorLogic';
import * as downloads from '@/lib/downloads';

describe('ImageDropZone', () => {
  it('filters non-images, supports drag/drop, keyboard trigger, and disabled state', () => {
    const onFilesSelected = vi.fn();
    const { container, rerender } = render(<ImageDropZone onFilesSelected={onFilesSelected} />);

    const zone = screen.getByRole('button');
    const fileEl = container.querySelector('input[type="file"]') as HTMLInputElement;
    const clickSpy = vi.spyOn(fileEl, 'click');
    fireEvent.keyDown(zone, { key: 'Enter' });
    fireEvent.keyDown(zone, { key: ' ' });
    expect(clickSpy).toHaveBeenCalledTimes(2);

    const png = new File(['png'], 'pic.png', { type: 'image/png' });
    const webpByExt = new File(['webp'], 'photo.webp', { type: '' });
    const txt = new File(['txt'], 'notes.txt', { type: 'text/plain' });

    fireEvent.dragOver(zone);
    fireEvent.dragLeave(zone);
    fireEvent.drop(zone, { dataTransfer: { files: [txt, png, webpByExt] } });
    expect(onFilesSelected).toHaveBeenCalledWith([png, webpByExt]);

    const input = container.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [png] } });
    expect(onFilesSelected).toHaveBeenCalledTimes(2);

    rerender(<ImageDropZone onFilesSelected={onFilesSelected} disabled />);
    fireEvent.drop(zone, { dataTransfer: { files: [png] } });
    expect(onFilesSelected).toHaveBeenCalledTimes(2);
  });
});

describe('ImageCompressorTool workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:mock-${Math.random()}`);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  it('loads sample image, recompresses, downloads single/zip, removes, and clears', async () => {
    const sampleFile = new File(['sample'], 'sample.png', { type: 'image/png' });
    vi.spyOn(compressorLogic, 'createSampleImageFile').mockResolvedValue(sampleFile);
    const compressSpy = vi.spyOn(compressorLogic, 'compressImageFile').mockResolvedValue({
      blob: new Blob(['tiny'], { type: 'image/png' }),
      width: 400,
      height: 300,
      origWidth: 800,
      origHeight: 600,
    });
    const dlFileSpy = vi.spyOn(downloads, 'downloadFile').mockReturnValue(true);
    const dlZipSpy = vi.spyOn(downloads, 'downloadZip').mockReturnValue(true);

    const { container } = render(<ImageCompressorTool />);
    fireEvent.click(screen.getByRole('button', { name: /Sample Image/i }));

    await screen.findByText('sample.png');
    expect(compressSpy).toHaveBeenCalledTimes(1);

    // Download single file
    fireEvent.click(screen.getByTitle('Download compressed image'));
    expect(dlFileSpy).toHaveBeenCalled();

    // Compare modal open & close
    fireEvent.click(screen.getByTitle('Compare Before & After'));
    expect(screen.getByText(/Original \(800×600\)/i)).toBeInTheDocument();
    const modalHeader = screen
      .getByText('Drag slider to inspect compressed quality')
      .closest('.border-b')!;
    fireEvent.click(modalHeader.querySelector('button')!);

    // Add second file via dropzone input and test Download All (ZIP) + Recompress All
    const secondFile = new File(['second'], 'banner.jpg', { type: 'image/jpeg' });
    const fileInput = container.querySelector('input[type="file"]')!;
    fireEvent.change(fileInput, { target: { files: [secondFile] } });
    await screen.findByText('banner.jpg');

    fireEvent.click(screen.getByRole('button', { name: /Recompress All/i }));
    await waitFor(() => expect(compressSpy).toHaveBeenCalledTimes(4));

    fireEvent.click(screen.getByRole('button', { name: /Download All/i }));
    await waitFor(() => expect(dlZipSpy).toHaveBeenCalled());

    fireEvent.click(screen.getAllByTitle('Remove image')[0]);
    expect(screen.queryByText('sample.png')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Clear$/i }));
    expect(screen.queryByText('banner.jpg')).not.toBeInTheDocument();
  });

  it('records error status when compression throws', async () => {
    vi.spyOn(compressorLogic, 'compressImageFile').mockRejectedValue(new Error('Decode error'));
    const { container } = render(<ImageCompressorTool />);
    const fileInput = container.querySelector('input[type="file"]')!;
    fireEvent.change(fileInput, {
      target: { files: [new File(['bad'], 'corrupt.png', { type: 'image/png' })] },
    });

    await screen.findByText('Decode error');
    expect(screen.getByText('Failed')).toBeInTheDocument();
  });

  it('adjusts quality slider/presets, output format, resize preset, and grayscale in CompressionControls', () => {
    const { container } = render(<ImageCompressorTool />);

    const qualitySlider = container.querySelector('input[type="range"]') as HTMLInputElement;
    fireEvent.change(qualitySlider, { target: { value: '60' } });
    expect(screen.getByText('60%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Compact (50%)' }));
    expect(screen.getByText('50%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'PNG' }));
    expect(screen.getByText(/Notice: PNG is lossless/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '1280px (HD)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Grayscale' }));
    expect(screen.getByRole('button', { name: 'Grayscale' }).className).toContain('bg-primary');
  });
});
