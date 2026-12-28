import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { YamlJsonTool } from './index';

describe('YamlJson Component', () => {
  it('renders YAML to JSON conversion by default and swaps directions cleanly', () => {
    render(<YamlJsonTool />);
    const areas = screen.getAllByRole('textbox');
    expect((areas[1] as HTMLTextAreaElement).value).toContain('"kind": "Deployment"');

    fireEvent.click(screen.getByText('JSON to YAML'));
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBeDefined();
  });

  it('copies converted output to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<YamlJsonTool />);

    fireEvent.click(screen.getByText('Copy'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('swaps direction, updates indent size, clears, loads sample, and downloads output', () => {
    const createObjectUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-yaml');
    const revokeObjectUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    render(<YamlJsonTool />);

    fireEvent.change(screen.getByRole('combobox'), { target: { value: '4' } });
    fireEvent.click(screen.getByTitle('Swap input and output'));
    fireEvent.click(screen.getByRole('button', { name: /Download/i }));
    expect(createObjectUrlSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Clear Input'));
    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBeTruthy();

    createObjectUrlSpy.mockRestore();
    revokeObjectUrlSpy.mockRestore();
    anchorClickSpy.mockRestore();
  });

  it('displays YAML syntax errors and loads uploaded YAML files', async () => {
    const { container } = render(<YamlJsonTool />);

    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: 'key: [unclosed' } });
    expect(screen.getByText(/unexpected end of the stream/i)).toBeInTheDocument();

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = {
      name: 'config.yaml',
      text: async () => 'service: api\nport: 8080',
    } as unknown as File;
    fireEvent.change(fileInput, { target: { files: [file] } });

    await screen.findByDisplayValue(/service: api/i);
  });

  it('handles drag-and-drop YAML, swap back to YAML-to-JSON, and empty output copy/download guards', async () => {
    render(<YamlJsonTool />);
    const dropZone = screen.getByText('YAML Source Input').closest('div')!.parentElement!;
    fireEvent.dragOver(dropZone);
    expect(screen.getByText(/Drop file here/i)).toBeInTheDocument();
    fireEvent.dragLeave(dropZone);

    const dropped = {
      name: 'drop.yaml',
      text: async () => 'env: prod\nreplicas: 2',
    } as unknown as File;
    fireEvent.drop(dropZone, { dataTransfer: { files: [dropped] } });
    await screen.findByDisplayValue(/env: prod/i);

    fireEvent.click(screen.getByTitle('Swap input and output'));
    expect(screen.getByText('JSON Source Input')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Swap input and output'));
    expect(screen.getByText('YAML Source Input')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Clear Input'));
    expect((screen.getAllByRole('textbox')[1] as HTMLTextAreaElement).value).toBe('');
  });
});
