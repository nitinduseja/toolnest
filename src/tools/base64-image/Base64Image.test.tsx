import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Base64ImageTool } from './index';

describe('Base64Image Component', () => {
  it('renders multi-file dropzone in encode mode by default', () => {
    render(<Base64ImageTool />);
    expect(screen.getByText('Image to Base64 (Multi-File)')).toBeInTheDocument();
    expect(
      screen.getByText(/Click or drag & drop image\(s\) to encode into Base64/)
    ).toBeInTheDocument();
  });

  it('switches to Base64 to Image decoder mode and previews sample image', () => {
    render(<Base64ImageTool />);
    fireEvent.click(screen.getByText('Base64 to Image'));
    expect(screen.getByText('Download Image')).toBeInTheDocument();
    expect(screen.getByText('Load Sample')).toBeInTheDocument();
  });
});
