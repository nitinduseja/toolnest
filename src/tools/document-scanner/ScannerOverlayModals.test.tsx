import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MagnifierLoupe } from './MagnifierLoupe';
import { PageStampOverlay } from './PageStampOverlay';
import { SignaturePadModal } from './SignaturePadModal';
import { PageThumbnailsStrip } from './PageThumbnailsStrip';
import type { ScannedPageItem } from './scannerDb';

function makeMockCtx() {
  return {
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    stroke: vi.fn(),
    save: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn(),
    restore: vi.fn(),
    imageSmoothingQuality: 'low',
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 0,
    lineCap: '',
    lineJoin: '',
    textAlign: '',
    textBaseline: '',
    font: '',
  } as unknown as CanvasRenderingContext2D;
}

describe('MagnifierLoupe', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns null when hidden or missing coordinates and draws zoomed preview when visible', () => {
    const src = document.createElement('canvas');
    src.width = 400;
    src.height = 400;
    const ctx = makeMockCtx();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx);

    const { container, rerender } = render(
      <MagnifierLoupe sourceCanvas={src} pos={null} screenPos={null} visible={false} />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <MagnifierLoupe
        sourceCanvas={src}
        pos={{ x: 100, y: 120 }}
        screenPos={{ x: 200, y: 200 }}
        visible
        size={120}
        zoom={2}
      />
    );

    const canvas = container.querySelector('canvas');
    expect(canvas).toBeInTheDocument();
    expect(ctx.drawImage).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
  });
});

describe('PageStampOverlay', () => {
  it('supports scaling, dragging, and removal of a stamp overlay', () => {
    const onUpdate = vi.fn();
    const { container, rerender } = render(<PageStampOverlay stamp={null} onUpdate={onUpdate} />);
    expect(container.firstChild).toBeNull();

    const stamp = {
      dataUrl: 'data:image/png;base64,STAMP',
      xPercent: 10,
      yPercent: 20,
      scale: 1,
    };
    const wrapper = document.createElement('div');
    vi.spyOn(wrapper, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    document.body.appendChild(wrapper);

    rerender(<PageStampOverlay stamp={stamp} onUpdate={onUpdate} />);
    const img = screen.getByAltText('Stamp or signature');
    const dragSurface = img.parentElement as HTMLElement;
    dragSurface.setPointerCapture = vi.fn();

    // Scale up and down
    fireEvent.click(screen.getByTitle('Make larger'));
    expect(onUpdate).toHaveBeenCalledWith({ ...stamp, scale: 1.15 });

    fireEvent.click(screen.getByTitle('Make smaller'));
    expect(onUpdate).toHaveBeenCalledWith({ ...stamp, scale: 0.85 });

    // Drag gesture
    vi.spyOn(dragSurface.parentElement!, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    fireEvent.pointerDown(dragSurface, { clientX: 20, clientY: 40, pointerId: 1 });
    fireEvent.pointerMove(dragSurface, { clientX: 60, clientY: 80 });
    fireEvent.pointerUp(dragSurface);
    expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ xPercent: 30, yPercent: 40 }));

    // Delete button
    fireEvent.click(screen.getByTitle('Remove signature'));
    expect(onUpdate).toHaveBeenCalledWith(null);
    wrapper.remove();
  });
});

describe('SignaturePadModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(makeMockCtx());
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/png;base64,SIGNED'
    );
  });

  it('draws a signature, switches to business stamps, clears, and saves', () => {
    const onClose = vi.fn();
    const onSave = vi.fn();

    const { rerender, container } = render(
      <SignaturePadModal isOpen={false} onClose={onClose} onSave={onSave} />
    );
    expect(container.firstChild).toBeNull();

    rerender(<SignaturePadModal isOpen onClose={onClose} onSave={onSave} />);
    const applyBtn = screen.getByRole('button', { name: /Apply to Page/i });
    expect(applyBtn).toBeDisabled();

    const canvas = container.querySelector('canvas')!;
    canvas.setPointerCapture = vi.fn();
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 500,
      height: 240,
      right: 500,
      bottom: 240,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerMove(canvas, { clientX: 50, clientY: 50 });
    fireEvent.pointerUp(canvas);
    expect(applyBtn).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: /Clear/i }));
    expect(applyBtn).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Business Stamp/i }));
    fireEvent.click(screen.getByRole('button', { name: 'APPROVED' }));
    expect(applyBtn).toBeEnabled();

    fireEvent.click(applyBtn);
    expect(onSave).toHaveBeenCalledWith('data:image/png;base64,SIGNED');
    expect(onClose).toHaveBeenCalled();
  });
});

describe('PageThumbnailsStrip', () => {
  const pages: ScannedPageItem[] = [
    {
      id: 'p1',
      originalDataUrl: 'data:image/png;base64,P1',
      processedDataUrl: 'data:image/png;base64,P1P',
      rotation: 0,
      filter: 'original',
      brightness: 100,
      contrast: 100,
    },
    {
      id: 'p2',
      originalDataUrl: 'data:image/png;base64,P2',
      processedDataUrl: 'data:image/png;base64,P2P',
      rotation: 0,
      filter: 'magic',
      brightness: 100,
      contrast: 100,
    },
  ];

  it('selects, reorders, duplicates, deletes pages, and triggers camera/upload', () => {
    const onSelect = vi.fn();
    const onReorder = vi.fn();
    const onDuplicate = vi.fn();
    const onDelete = vi.fn();
    const onOpenCam = vi.fn();
    const onUploadClick = vi.fn();

    render(
      <PageThumbnailsStrip
        pages={pages}
        activeId="p1"
        onSelect={onSelect}
        onReorder={onReorder}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
        onOpenCam={onOpenCam}
        onUploadClick={onUploadClick}
      />
    );

    expect(screen.getByText('Document Pages (2)')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Scan new page with camera'));
    expect(onOpenCam).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTitle('Upload image as new page'));
    fireEvent.click(screen.getByRole('button', { name: /Add Page/i }));
    expect(onUploadClick).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByAltText('Page 2'));
    expect(onSelect).toHaveBeenCalledWith('p2');

    // Page 1 action buttons: [left(disabled), duplicate, delete, right]
    const p1Card = screen.getByAltText('Page 1').parentElement!;
    const p1Buttons = p1Card.querySelectorAll('button');
    fireEvent.click(p1Buttons[1]);
    expect(onDuplicate).toHaveBeenCalledWith('p1');

    fireEvent.click(p1Buttons[2]);
    expect(onDelete).toHaveBeenCalledWith('p1');

    fireEvent.click(p1Buttons[3]);
    expect(onReorder).toHaveBeenCalledWith([pages[1], pages[0]]);

    const p2Card = screen.getByAltText('Page 2').parentElement!;
    fireEvent.click(p2Card.querySelectorAll('button')[0]);
    expect(onReorder).toHaveBeenCalledWith([pages[1], pages[0]]);
  });
});
