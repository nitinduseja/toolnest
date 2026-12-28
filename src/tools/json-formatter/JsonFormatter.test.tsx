import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { JsonFormatter } from './index';

describe('JsonFormatter Component', () => {
  it('prettifies, compacts, validates, and displays syntax errors on invalid JSON', () => {
    render(
      <MemoryRouter>
        <JsonFormatter />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Prettify'));
    const output = screen.getAllByRole('textbox')[1] as HTMLTextAreaElement;
    expect(output.value).toContain('"name": "Toolnest"');

    fireEvent.click(screen.getByText('Compact'));
    expect(output.value).toContain('{"name":"Toolnest"');

    fireEvent.click(screen.getByText('Validate'));
    expect(output.value).toBe('Valid JSON structure.');

    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: '{ broken' } });
    fireEvent.click(screen.getByText('Validate'));
    expect(screen.getByText(/JSON Syntax Error:/)).toBeInTheDocument();
  });

  it('copies JSON output cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <JsonFormatter />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Copy'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('switches indent modes, clears, loads sample, downloads, and accepts uploaded JSON', async () => {
    const createObjectUrl = URL.createObjectURL;
    const revokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:json-mock');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { container } = render(
      <MemoryRouter>
        <JsonFormatter />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: '4 Sp' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tab' }));
    fireEvent.click(screen.getByRole('button', { name: '2 Sp' }));

    fireEvent.click(screen.getByTitle('Clear All'));
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBe('');

    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toContain('Toolnest');

    fireEvent.click(screen.getByTitle('Download JSON'));
    expect(clickSpy).toHaveBeenCalled();

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const uploadedFile = {
      name: 'sample.json',
      text: async () => '{"uploaded":true}',
    } as unknown as File;
    await act(async () => {
      fireEvent.change(fileInput, { target: { files: [uploadedFile] } });
      await Promise.resolve();
    });
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBe(
      '{"uploaded":true}'
    );

    URL.createObjectURL = createObjectUrl;
    URL.revokeObjectURL = revokeObjectUrl;
  });

  it('handles drag-and-drop JSON, incoming handoff, and invalid prettify/minify errors', async () => {
    render(
      <MemoryRouter>
        <JsonFormatter />
      </MemoryRouter>
    );

    const dropZone = screen.getByText('Raw Payload (Input)').closest('div')!.parentElement!;
    fireEvent.dragOver(dropZone);
    expect(screen.getByText(/Drop file to load/i)).toBeInTheDocument();
    fireEvent.dragLeave(dropZone);

    const dropped = {
      name: 'drop.json',
      text: async () => '{"dropped":1}',
    } as unknown as File;
    await act(async () => {
      fireEvent.drop(dropZone, { dataTransfer: { files: [dropped] } });
      await Promise.resolve();
    });
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBe('{"dropped":1}');

    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('toolnest:handoff', {
          detail: {
            sourceToolSlug: 'csv-json',
            targetToolSlug: 'json-formatter',
            data: '{"from":"handoff"}',
            timestamp: Date.now(),
          },
        })
      );
    });
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBe(
      '{"from":"handoff"}'
    );

    fireEvent.change(screen.getAllByRole('textbox')[0], { target: { value: '{broken' } });
    fireEvent.click(screen.getByText('Prettify'));
    expect(screen.getByText(/JSON Syntax Error:/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Compact'));
    expect(screen.getByText(/JSON Syntax Error:/)).toBeInTheDocument();
  });
});
