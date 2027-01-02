import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SvgPatterns } from './index';

describe('SvgPatterns Component', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('renders header title and curated presets', () => {
    render(<SvgPatterns />);
    expect(screen.getByText('SVG Pattern & Background Generator')).toBeInTheDocument();
    expect(screen.getByText('Blueprint Grid')).toBeInTheDocument();
    expect(screen.getByText('Cyberpunk PCB')).toBeInTheDocument();
  });

  it('switches pattern type and updates canvas style', () => {
    render(<SvgPatterns />);
    const gridBtn = screen.getByRole('button', { name: 'Grid' });
    fireEvent.click(gridBtn);
    const canvas = screen.getByTestId('pattern-canvas');
    expect(canvas.style.backgroundImage).toContain('data:image/svg+xml');
  });

  it('toggles preview card overlay', () => {
    render(<SvgPatterns />);
    expect(screen.getByText('Live Preview Overlay')).toBeInTheDocument();
    const toggleBtn = screen.getByRole('button', { name: 'Hide Overlay' });
    fireEvent.click(toggleBtn);
    expect(screen.queryByText('Live Preview Overlay')).not.toBeInTheDocument();
  });

  it('loads preset on button click', () => {
    render(<SvgPatterns />);
    const presetBtn = screen.getByText('Honeycomb Hive');
    fireEvent.click(presetBtn);
    const canvas = screen.getByTestId('pattern-canvas');
    expect(canvas.style.backgroundColor).toBe('rgb(69, 26, 3)');
  });

  it('copies generated CSS background code', async () => {
    render(<SvgPatterns />);
    const copyBtn = screen.getByRole('button', { name: /Copy Code/i });
    await act(async () => {
      fireEvent.click(copyBtn);
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('switches export tabs between Tailwind, SVG, Data URI, and downloads SVG file', () => {
    const createObjectUrl = URL.createObjectURL;
    const revokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:pattern-svg');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<SvgPatterns />);
    fireEvent.click(screen.getByRole('button', { name: /tailwind/i }));
    expect(screen.getByText(/bg-\[url\(/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^svg$/i }));
    expect(screen.getByText(/<svg xmlns=/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^uri$/i }));
    expect(screen.getByText(/^data:image\/svg\+xml/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /SVG File/i }));
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();

    URL.createObjectURL = createObjectUrl;
    URL.revokeObjectURL = revokeObjectUrl;
  });

  it('updates foreground/background colors, transparent background, and sliders', () => {
    render(<SvgPatterns />);

    const fgHex = screen.getByLabelText('Foreground hex') as HTMLInputElement;
    fireEvent.change(fgHex, { target: { value: '#10b981' } });
    expect(fgHex.value).toBe('#10b981');

    const bgHex = screen.getByLabelText('Background hex') as HTMLInputElement;
    fireEvent.change(bgHex, { target: { value: '#09090b' } });
    expect(bgHex.value).toBe('#09090b');

    const transparentCheckbox = screen.getByRole('checkbox');
    fireEvent.click(transparentCheckbox);
    expect(bgHex).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Scale'), { target: { value: '48' } });
    fireEvent.change(screen.getByLabelText('Stroke Width'), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText('Opacity'), { target: { value: '0.5' } });

    expect(screen.getByText('48px')).toBeInTheDocument();
    expect(screen.getByText('3px')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });
});
