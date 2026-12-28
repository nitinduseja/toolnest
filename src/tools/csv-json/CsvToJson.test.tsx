import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CsvToJsonTool } from './index';

describe('CsvToJsonTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default CSV sample and converts rows to JSON', () => {
    render(
      <MemoryRouter>
        <CsvToJsonTool />
      </MemoryRouter>
    );

    expect(screen.getByText('CSV Source Input')).toBeInTheDocument();
    expect(screen.getByText('3 rows')).toBeInTheDocument();
    const textareas = screen.getAllByRole('textbox');
    expect(textareas[1].getAttribute('readonly')).not.toBeNull();
    expect((textareas[1] as HTMLTextAreaElement).value).toContain('"Linus Torvalds"');
  });

  it('switches direction to JSON to CSV, swaps content, and clears/restores sample', () => {
    render(
      <MemoryRouter>
        <CsvToJsonTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'JSON to CSV' }));
    expect(screen.getByText('JSON Source Input')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Swap/i }));
    expect(screen.getByText('CSV Source Input')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Clear Input'));
    expect(screen.getByText('0 chars')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(screen.getByText('3 rows')).toBeInTheDocument();
  });

  it('copies converted output cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <CsvToJsonTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('adjusts delimiter, header, blank-line, indent, and download controls in CsvJsonToolbar', () => {
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:csv-mock');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { container } = render(
      <MemoryRouter>
        <CsvToJsonTool />
      </MemoryRouter>
    );

    const selects = container.querySelectorAll('select');
    fireEvent.change(selects[0], { target: { value: ';' } });
    fireEvent.change(selects[1], { target: { value: '4' } });

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    const downloadBtn = screen.getByRole('button', { name: /Download/i });
    fireEvent.click(downloadBtn);
    expect(clickSpy).toHaveBeenCalled();
  });

  it('loads CSV content via hidden file upload input', async () => {
    const { container } = render(
      <MemoryRouter>
        <CsvToJsonTool />
      </MemoryRouter>
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = {
      name: 'rows.csv',
      text: async () => 'id,val\n1,alpha',
    } as unknown as File;
    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [file] } });
      await Promise.resolve();
    });

    expect((screen.getAllByRole('textbox')[1] as HTMLTextAreaElement).value).toContain('"alpha"');
  });

  it('handles drag-and-drop CSV/JSON files, handoff events, and conversion errors', async () => {
    render(
      <MemoryRouter>
        <CsvToJsonTool />
      </MemoryRouter>
    );

    const dropZone = screen.getByText('CSV Source Input').closest('div')!.parentElement!;
    fireEvent.dragOver(dropZone);
    expect(screen.getByText(/Drop file here/i)).toBeInTheDocument();
    fireEvent.dragLeave(dropZone);

    const droppedFile = {
      name: 'drop.csv',
      text: async () => 'k,v\nx,42',
    } as unknown as File;
    await act(async () => {
      fireEvent.drop(dropZone, { dataTransfer: { files: [droppedFile] } });
      await Promise.resolve();
    });
    expect((screen.getAllByRole('textbox')[1] as HTMLTextAreaElement).value).toContain('"x"');

    // Incoming JSON handoff switches direction to json-to-csv
    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('toolnest:handoff', {
          detail: {
            sourceToolSlug: 'json-formatter',
            targetToolSlug: 'csv-json',
            data: '[{"a":1}]',
            timestamp: Date.now(),
          },
        })
      );
    });
    expect(screen.getByText('JSON Source Input')).toBeInTheDocument();

    // Swap back to csv-to-json
    fireEvent.click(screen.getByRole('button', { name: /Swap/i }));
    expect(screen.getByText('CSV Source Input')).toBeInTheDocument();

    // Incoming CSV handoff stays on csv-to-json
    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('toolnest:handoff', {
          detail: {
            sourceToolSlug: 'data-chart',
            targetToolSlug: 'csv-json',
            data: 'name,score\nAda,100',
            timestamp: Date.now(),
          },
        })
      );
    });
    expect(screen.getByText('CSV Source Input')).toBeInTheDocument();

    // Trigger JSON-to-CSV error path
    fireEvent.click(screen.getByRole('button', { name: 'JSON to CSV' }));
    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: '{bad json' } });
    expect((screen.getAllByRole('textbox')[1] as HTMLTextAreaElement).value).toBe('');
  });
});
