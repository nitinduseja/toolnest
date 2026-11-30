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
});
