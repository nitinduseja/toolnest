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

  it('adds/removes rows and columns, edits cells, toggles alignment, and downloads markdown', () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:md-table');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { container } = render(
      <MemoryRouter>
        <MarkdownTableTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Add Row/i }));
    const inputs = container.querySelectorAll('table input');
    fireEvent.change(inputs[0], { target: { value: 'Capability' } });
    fireEvent.change(inputs[3], { target: { value: 'Fast' } });

    const alignBtns = screen.getAllByTitle(/Alignment:/i);
    fireEvent.click(alignBtns[0]);

    const delColBtns = screen.getAllByTitle('Delete column');
    fireEvent.click(delColBtns[delColBtns.length - 1]);

    const delRowBtns = screen.getAllByTitle('Delete row');
    fireEvent.click(delRowBtns[delRowBtns.length - 1]);

    fireEvent.click(screen.getByTitle('Download table.md'));
    expect(clickSpy).toHaveBeenCalled();
  });
});
