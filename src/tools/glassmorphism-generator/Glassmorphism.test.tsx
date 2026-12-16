import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { GlassmorphismTool } from './index';

describe('GlassmorphismTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders live glass preview, background chips, and CSS export block', () => {
    render(<GlassmorphismTool />);

    expect(screen.getByText('Toolnest Glass')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sunset Glow' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Dark Nebula' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Copy CSS/i })).toBeInTheDocument();
  });

  it('switches between CSS and Tailwind CSS tabs and updates copy label', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<GlassmorphismTool />);

    fireEvent.click(screen.getByRole('button', { name: 'Tailwind CSS' }));
    const copyButton = screen.getByRole('button', { name: /Copy TAILWIND/i });
    fireEvent.click(copyButton);

    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('changes preview backdrop and resets settings', () => {
    render(<GlassmorphismTool />);

    fireEvent.click(screen.getByRole('button', { name: 'Dark Nebula' }));
    fireEvent.click(screen.getByRole('button', { name: /Reset/i }));
    expect(screen.getByRole('button', { name: 'Mesh Gradient' })).toBeInTheDocument();
  });

  it('updates blur, opacity, border, radius, and shadow controls', () => {
    const { container } = render(<GlassmorphismTool />);
    const rangeInputs = container.querySelectorAll('input[type="range"]');
    const colorInputs = container.querySelectorAll('input[type="color"]');

    expect(rangeInputs.length).toBe(7);
    expect(colorInputs.length).toBe(3);

    fireEvent.change(rangeInputs[0], { target: { value: '24' } });
    expect(screen.getByText('24px')).toBeInTheDocument();

    fireEvent.change(rangeInputs[1], { target: { value: '0.5' } });
    expect(screen.getByText('50%')).toBeInTheDocument();

    fireEvent.change(rangeInputs[2], { target: { value: '3' } });
    fireEvent.change(rangeInputs[3], { target: { value: '0.8' } });
    expect(screen.getByText('3px • 80%')).toBeInTheDocument();

    fireEvent.change(rangeInputs[4], { target: { value: '32' } });
    expect(screen.getByText('32px')).toBeInTheDocument();

    fireEvent.change(rangeInputs[5], { target: { value: '40' } });
    fireEvent.change(rangeInputs[6], { target: { value: '0.6' } });
    expect(screen.getByText('40px blur • 60%')).toBeInTheDocument();

    fireEvent.change(colorInputs[0], { target: { value: '#112233' } });
    fireEvent.change(colorInputs[1], { target: { value: '#445566' } });
    fireEvent.change(colorInputs[2], { target: { value: '#778899' } });
  });
});
