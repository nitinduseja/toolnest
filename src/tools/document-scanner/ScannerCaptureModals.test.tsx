import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { CameraScannerModal } from './CameraScannerModal';
import { CornerCropModal } from './CornerCropModal';
import { CameraErrorView } from './CameraErrorView';

vi.mock('./edgeDetectionLogic', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./edgeDetectionLogic')>();
  return {
    ...actual,
    detectDocumentCorners: vi.fn(() => ({
      tl: { x: 10, y: 10 },
      tr: { x: 190, y: 10 },
      br: { x: 190, y: 190 },
      bl: { x: 10, y: 190 },
    })),
  };
});

vi.mock('./perspectiveLogic', () => ({
  warpPerspective: vi.fn(() => ({
    width: 100,
    height: 100,
    data: new Uint8ClampedArray(100 * 100 * 4),
  })),
}));

function makeCanvasCtx() {
  return {
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    getImageData: vi.fn(() => ({
      width: 200,
      height: 200,
      data: new Uint8ClampedArray(200 * 200 * 4),
    })),
    putImageData: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
  } as unknown as CanvasRenderingContext2D;
}

describe('CameraErrorView', () => {
  it('renders denied and inuse states and triggers retry and file fallback', () => {
    const onRetry = vi.fn();
    const onFileFallback = vi.fn();

    const { rerender } = render(
      <CameraErrorView
        errorType="denied"
        errorMessage="Permission blocked"
        onRetry={onRetry}
        onFileFallback={onFileFallback}
      />
    );
    expect(screen.getByText('Camera Permission Denied')).toBeInTheDocument();
    expect(screen.getByText(/How to grant permission/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Try Again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <CameraErrorView
        errorType="inuse"
        errorMessage="Camera busy"
        onRetry={onRetry}
        onFileFallback={onFileFallback}
      />
    );
    expect(screen.getByText('Camera Unavailable')).toBeInTheDocument();
    expect(screen.getByText(/close any other programs/i)).toBeInTheDocument();

    rerender(
      <CameraErrorView
        errorType="notfound"
        errorMessage="No camera device"
        onRetry={onRetry}
        onFileFallback={onFileFallback}
      />
    );
    expect(screen.getByText('No camera device')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Upload Image \/ Photo/i }));
  });
});

describe('CameraScannerModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(makeCanvasCtx());
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/jpeg;base64,CAPTURED'
    );
  });

  it('shows error fallback when camera fails and handles active camera capture & batch mode', async () => {
    const onClose = vi.fn();
    const onCapture = vi.fn();
    const stopMock = vi.fn();
    const applyConstraintsMock = vi.fn().mockResolvedValue(undefined);
    const getUserMediaMock = vi
      .fn()
      .mockRejectedValueOnce(
        Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' })
      )
      .mockRejectedValueOnce(
        Object.assign(new Error('Permission denied'), { name: 'NotAllowedError' })
      );

    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: getUserMediaMock },
    });

    const { rerender } = render(
      <CameraScannerModal isOpen onClose={onClose} onCapture={onCapture} />
    );

    await screen.findByText('Camera Permission Denied');

    getUserMediaMock.mockResolvedValue({
      getTracks: () => [{ stop: stopMock }],
      getVideoTracks: () => [
        {
          stop: stopMock,
          getCapabilities: () => ({ torch: true }),
          applyConstraints: applyConstraintsMock,
        },
      ],
    });
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);

    fireEvent.click(screen.getByRole('button', { name: /Try Again/i }));
    await waitFor(() => expect(screen.getByTitle('Turn on flash')).toBeInTheDocument());

    fireEvent.click(screen.getByTitle('Turn on flash'));
    await waitFor(() => expect(applyConstraintsMock).toHaveBeenCalled());

    fireEvent.click(screen.getByTitle('Switch to batch scanning'));
    expect(screen.getByText('Batch Mode (0)')).toBeInTheDocument();

    const captureButtons = screen.getAllByRole('button');
    fireEvent.click(captureButtons[captureButtons.length - 1]);
    expect(onCapture).toHaveBeenCalledWith('data:image/jpeg;base64,CAPTURED');
    expect(screen.getByText('1 page')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Done/i }));
    expect(onClose).toHaveBeenCalled();

    rerender(<CameraScannerModal isOpen={false} onClose={onClose} onCapture={onCapture} />);
    expect(stopMock).toHaveBeenCalled();
  });
});

describe('CornerCropModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(makeCanvasCtx());
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/jpeg;base64,CROPPED'
    );
  });

  it('loads image, allows dragging corners, resetting, and applying perspective crop', async () => {
    let createdImg: {
      onload: (() => void) | null;
      width: number;
      height: number;
      src: string;
    } | null = null;
    vi.spyOn(globalThis, 'Image').mockImplementation(function MockImage() {
      const img = {
        width: 200,
        height: 200,
        crossOrigin: '',
        onload: null as (() => void) | null,
        set src(_v: string) {
          // Defer trigger or allow manual onload
        },
      };
      createdImg = img;
      return img as unknown as HTMLImageElement;
    });

    const onClose = vi.fn();
    const onApply = vi.fn();
    const { container } = render(
      <CornerCropModal
        isOpen
        imageSrc="data:image/png;base64,RAW"
        onClose={onClose}
        onApply={onApply}
      />
    );

    expect(createdImg).not.toBeNull();
    act(() => {
      createdImg!.onload?.();
    });

    const canvas = container.querySelector('canvas')!;
    canvas.setPointerCapture = vi.fn();
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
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

    fireEvent.pointerDown(canvas, { clientX: 12, clientY: 12, pointerId: 1 });
    fireEvent.pointerMove(canvas, { clientX: 25, clientY: 30 });
    fireEvent.pointerUp(canvas);

    fireEvent.click(screen.getByRole('button', { name: /Reset Corners/i }));
    fireEvent.click(screen.getByRole('button', { name: /Auto-Detect/i }));
    fireEvent.click(screen.getByRole('button', { name: /Apply Crop & Perspective/i }));

    expect(onApply).toHaveBeenCalledWith('data:image/jpeg;base64,CROPPED');
    expect(onClose).toHaveBeenCalled();
  });
});
