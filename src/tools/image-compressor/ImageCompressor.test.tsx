import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ImageCompressorTool } from './index';
import { ImageListTable } from './ImageListTable';
import { ImageComparisonModal } from './ImageComparisonModal';
import { ImageFileItem } from './types';

function makeImageItem(overrides: Partial<ImageFileItem> = {}): ImageFileItem {
  return {
    id: 'img_1',
    name: 'photo.png',
    originalFile: new File(['raw'], 'photo.png', { type: 'image/png' }),
    originalUrl: 'blob:orig',
    originalSize: 2000,
    originalWidth: 1600,
    originalHeight: 1200,
    compressedBlob: new Blob(['comp']),
    compressedUrl: 'blob:comp',
    compressedSize: 800,
    compressedWidth: 800,
    compressedHeight: 600,
    status: 'done',
    ...overrides,
  };
}

describe('ImageCompressorTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders compressor header, sample action, and settings panel', () => {
    render(<ImageCompressorTool />);

    expect(screen.getByText('Image Compressor & Converter')).toBeInTheDocument();
    expect(screen.getByText('100% In-Browser')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sample Image/i })).toBeInTheDocument();
    expect(screen.getByText('COMPRESSION & CONVERSION SETTINGS')).toBeInTheDocument();
  });

  it('renders ImageListTable statuses and triggers compare, download, and remove callbacks', () => {
    const onCompare = vi.fn();
    const onDownload = vi.fn();
    const onRemove = vi.fn();

    const { container } = render(
      <ImageListTable
        items={[]}
        onCompare={onCompare}
        onDownload={onDownload}
        onRemove={onRemove}
      />
    );
    expect(container.firstChild).toBeNull();

    const items: ImageFileItem[] = [
      makeImageItem({ id: 'done_1', name: 'smaller.png' }),
      makeImageItem({
        id: 'done_2',
        name: 'larger.png',
        originalSize: 500,
        compressedSize: 750,
      }),
      makeImageItem({
        id: 'proc_1',
        name: 'working.png',
        compressedUrl: null,
        compressedSize: 0,
        status: 'processing',
      }),
      makeImageItem({
        id: 'err_1',
        name: 'broken.png',
        compressedUrl: null,
        compressedSize: 0,
        status: 'error',
        errorMessage: 'Corrupt image stream',
      }),
    ];

    render(
      <ImageListTable
        items={items}
        onCompare={onCompare}
        onDownload={onDownload}
        onRemove={onRemove}
      />
    );

    expect(screen.getByText('IMAGES (4)')).toBeInTheDocument();
    expect(screen.getByText('-60%')).toBeInTheDocument();
    expect(screen.getByText('+50%')).toBeInTheDocument();
    expect(screen.getByText('Compressing...')).toBeInTheDocument();
    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('Corrupt image stream')).toBeInTheDocument();

    fireEvent.click(screen.getAllByTitle('Compare Before & After')[0]);
    expect(onCompare).toHaveBeenCalledWith(items[0]);

    fireEvent.click(screen.getAllByTitle('Download compressed image')[0]);
    expect(onDownload).toHaveBeenCalledWith(items[0]);

    fireEvent.click(screen.getAllByTitle('Remove image')[0]);
    expect(onRemove).toHaveBeenCalledWith('done_1');
  });

  it('renders ImageComparisonModal, supports slider drag/touch, and closes cleanly', () => {
    const onClose = vi.fn();
    const { container, rerender } = render(<ImageComparisonModal item={null} onClose={onClose} />);
    expect(container.firstChild).toBeNull();

    const item = makeImageItem();
    rerender(<ImageComparisonModal item={item} onClose={onClose} />);

    expect(screen.getByText('photo.png')).toBeInTheDocument();
    expect(screen.getByText(/Original \(1600×1200\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Compressed \(800×600\)/i)).toBeInTheDocument();

    const divider = screen.getByText('↔').parentElement!;
    fireEvent.mouseDown(divider);
    fireEvent.mouseMove(divider.closest('.fixed')!, { clientX: 100 });
    fireEvent.mouseUp(divider.closest('.fixed')!);
    fireEvent.touchMove(divider, { touches: [{ clientX: 50 }] });

    const closeBtn = screen.getByText('-60%').closest('div')!.querySelector('button')!;
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
