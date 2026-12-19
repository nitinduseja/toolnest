import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Base64ImageTool } from './index';
import * as clipboard from '@/lib/clipboard';

describe('Base64Image Component', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders multi-file dropzone in encode mode by default', () => {
    render(<Base64ImageTool />);
    expect(screen.getByText('Image to Base64 (Multi-File)')).toBeInTheDocument();
    expect(
      screen.getByText(/Click or drag & drop image\(s\) to encode into Base64/)
    ).toBeInTheDocument();
  });

  it('encodes uploaded images, switches snippet formats, copies, and clears items', async () => {
    const copySpy = vi.spyOn(clipboard, 'copyToClipboard').mockResolvedValue(true);
    const { container } = render(<Base64ImageTool />);

    const input = container.querySelector('input[type="file"]')!;
    const f1 = new File(['png1'], 'logo.png', { type: 'image/png' });
    const f2 = new File(['png2'], 'icon.png', { type: 'image/png' });

    fireEvent.change(input, { target: { files: [f1, f2] } });

    await screen.findByText('logo.png');
    expect(screen.getByText('icon.png')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'HTML <img>' }));
    const altInput = screen.getByDisplayValue('Image');
    fireEvent.change(altInput, { target: { value: 'Brand Logo' } });

    const snippetInputs = container.querySelectorAll('input[readonly]');
    expect((snippetInputs[0] as HTMLInputElement).value).toContain('alt="Brand Logo"');

    fireEvent.click(screen.getByRole('button', { name: /Copy All Snippets/i }));
    await waitFor(() => expect(copySpy).toHaveBeenCalled());
    await screen.findByText('Copied All!');

    fireEvent.click(screen.getAllByRole('button', { name: 'Copy' })[0]);
    await waitFor(() => expect(copySpy).toHaveBeenCalledTimes(2));

    fireEvent.click(screen.getByTitle('Clear All'));
    expect(screen.queryByText('logo.png')).not.toBeInTheDocument();
  });

  it('handles drag/drop and switches to Base64 to Image decoder mode', async () => {
    const { container } = render(<Base64ImageTool />);
    const dropzone = screen.getByText(/Click or drag & drop image\(s\)/i).parentElement!;
    const f1 = new File(['gif'], 'anim.gif', { type: 'image/gif' });

    fireEvent.dragOver(dropzone);
    fireEvent.dragLeave(dropzone);
    fireEvent.drop(dropzone, { dataTransfer: { files: [f1] } });
    await screen.findByText('anim.gif');

    // Remove single item via row trash button
    const itemTrashBtns = container.querySelectorAll('button[title="Clear All"]');
    expect(itemTrashBtns.length).toBe(1);

    fireEvent.click(screen.getByText('Base64 to Image'));
    expect(screen.getByText('Download Image')).toBeInTheDocument();
    expect(screen.getByText('Load Sample')).toBeInTheDocument();

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:decoded-img');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    fireEvent.click(screen.getByRole('button', { name: /Load Sample/i }));
    fireEvent.click(screen.getByRole('button', { name: /Download Image/i }));
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeSpy).toHaveBeenCalledWith('blob:decoded-img');
  });
});
