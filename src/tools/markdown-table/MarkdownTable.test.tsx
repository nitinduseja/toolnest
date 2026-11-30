import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MarkdownTableTool } from './index';

describe('MarkdownTableTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders interactive grid and GFM markdown output', () => {
    render(
      <MemoryRouter>
        <MarkdownTableTool />
      </MemoryRouter>
    );

    expect(screen.getByText('Generated GFM Markdown Table')).toBeInTheDocument();
    const textboxes = screen.getAllByRole('textbox');
    const output = textboxes[textboxes.length - 1] as HTMLTextAreaElement;
    expect(output.value).toContain('| Feature');
    expect(output.value).toContain('Toolnest');
  });

  it('adds columns/rows and imports CSV via modal', () => {
    render(
      <MemoryRouter>
        <MarkdownTableTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Add Column/i }));
    const textboxes = screen.getAllByRole('textbox');
    expect((textboxes[textboxes.length - 1] as HTMLTextAreaElement).value).toContain('Col 4');

    fireEvent.click(screen.getByRole('button', { name: /Import CSV/i }));
    fireEvent.change(screen.getByPlaceholderText(/Paste comma or tab delimited rows/i), {
      target: { value: 'Service,Status\nAPI,Online' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Import to Grid' }));

    const updatedBoxes = screen.getAllByRole('textbox');
    expect((updatedBoxes[updatedBoxes.length - 1] as HTMLTextAreaElement).value).toContain('API');
  });

  it('copies generated GFM markdown table cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <MarkdownTableTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Copy Markdown/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
