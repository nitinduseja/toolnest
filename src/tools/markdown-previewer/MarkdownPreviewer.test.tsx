import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MarkdownPreviewerTool } from './index';

describe('MarkdownPreviewerTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders split view with source editor and live HTML preview', () => {
    render(
      <MemoryRouter>
        <MarkdownPreviewerTool />
      </MemoryRouter>
    );

    expect(screen.getByText('Markdown Source')).toBeInTheDocument();
    expect(screen.getByText('Rendered Preview')).toBeInTheDocument();
    expect(screen.getByText(/words$/i)).toBeInTheDocument();
  });

  it('switches between Edit, Preview, and Split tabs and updates content', () => {
    render(
      <MemoryRouter>
        <MarkdownPreviewerTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(screen.queryByText('Rendered Preview')).not.toBeInTheDocument();

    const textarea = screen.getByPlaceholderText('Type or paste Markdown here...');
    fireEvent.change(textarea, { target: { value: '# Custom Heading' } });

    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    expect(screen.queryByText('Markdown Source')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Custom Heading' })).toBeInTheDocument();
  });

  it('copies markdown and restores sample after clearing', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <MarkdownPreviewerTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Copy MD/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Clear Markdown'));
    expect(screen.getByPlaceholderText('Type or paste Markdown here...')).toHaveValue('');

    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(
      (screen.getByPlaceholderText('Type or paste Markdown here...') as HTMLTextAreaElement).value
        .length
    ).toBeGreaterThan(0);
  });
});
