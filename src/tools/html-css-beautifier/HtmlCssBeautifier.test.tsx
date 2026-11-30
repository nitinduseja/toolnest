import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HtmlCssBeautifierTool } from './index';

describe('HtmlCssBeautifierTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default HTML sample and beautifies markup', () => {
    render(<HtmlCssBeautifierTool />);

    expect(screen.getByText('HTML Source Input')).toBeInTheDocument();
    expect(screen.getByText('Beautified Output')).toBeInTheDocument();
    expect(
      (screen.getByPlaceholderText(/Paste raw HTML markup/i) as HTMLTextAreaElement).value
    ).toContain('Toolnest Toolbox');
  });

  it('switches to CSS and Minify mode, and clears/restores sample', () => {
    render(<HtmlCssBeautifierTool />);

    fireEvent.click(screen.getByRole('button', { name: 'CSS' }));
    expect(screen.getByText('CSS Source Input')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Minify' }));
    expect(screen.getByText('Minified Output')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Clear Input'));
    expect(screen.getAllByText('0 chars').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(
      (screen.getByPlaceholderText(/Paste raw CSS markup/i) as HTMLTextAreaElement).value
    ).toContain('.btn');
  });

  it('copies formatted output to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<HtmlCssBeautifierTool />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
