import { describe, it, expect } from 'vitest';
import { computeDestDimensions, computeHomography, warpPerspective } from './perspectiveLogic';
import { QuadCorners } from './edgeDetectionLogic';

describe('perspectiveLogic', () => {
  it('computes clamped destination dimensions from quad corners', () => {
    const small: QuadCorners = {
      tl: { x: 0, y: 0 },
      tr: { x: 20, y: 0 },
      br: { x: 20, y: 30 },
      bl: { x: 0, y: 30 },
    };
    expect(computeDestDimensions(small)).toEqual({ width: 100, height: 100 });

    const rect: QuadCorners = {
      tl: { x: 10, y: 10 },
      tr: { x: 210, y: 10 },
      br: { x: 210, y: 160 },
      bl: { x: 10, y: 160 },
    };
    expect(computeDestDimensions(rect)).toEqual({ width: 200, height: 150 });
  });

  it('computes an identity homography for identical quads', () => {
    const quad = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
      { x: 0, y: 100 },
    ];
    const h = computeHomography(quad, quad);
    expect(h).toHaveLength(9);
    expect(h[0]).toBeCloseTo(1, 5);
    expect(h[4]).toBeCloseTo(1, 5);
    expect(h[8]).toBeCloseTo(1, 5);
    expect(h[1]).toBeCloseTo(0, 5);
    expect(h[3]).toBeCloseTo(0, 5);
  });

  it('warps a synthetic ImageData using 4-point perspective corners', () => {
    const width = 120;
    const height = 120;
    const data = new Uint8ClampedArray(width * height * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 200;
      data[i + 1] = 100;
      data[i + 2] = 50;
      data[i + 3] = 255;
    }
    const src = { width, height, data, colorSpace: 'srgb' } as ImageData;
    const corners: QuadCorners = {
      tl: { x: 5, y: 5 },
      tr: { x: 115, y: 10 },
      br: { x: 110, y: 115 },
      bl: { x: 10, y: 110 },
    };

    const warped = warpPerspective(src, corners);
    expect(warped.width).toBeGreaterThanOrEqual(100);
    expect(warped.height).toBeGreaterThanOrEqual(100);
    expect(warped.data[0]).toBe(200);
    expect(warped.data[1]).toBe(100);
    expect(warped.data[2]).toBe(50);
    expect(warped.data[3]).toBe(255);
  });
});
