import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ImageCompressorTool } from './index';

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
});
