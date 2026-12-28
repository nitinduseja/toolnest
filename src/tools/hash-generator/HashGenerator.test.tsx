import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HashGeneratorTool } from './index';
import { FileChecksumHasher } from './FileChecksumHasher';

describe('HashGeneratorTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default multi-hash view and computes digests cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<HashGeneratorTool />);

    expect(screen.getByLabelText(/Input Plaintext/i)).toHaveValue('Toolnest');
    expect(screen.getByText('SHA-256')).toBeInTheDocument();
    expect(screen.getByText('MD5')).toBeInTheDocument();

    await waitFor(() => {
      const copyButtons = screen.getAllByRole('button', { name: 'Copy' });
      expect(copyButtons[0]).toBeEnabled();
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'Copy' })[0]);
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('toggles uppercase hex and switches between HMAC and File Checksum modes', async () => {
    render(<HashGeneratorTool />);

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Copy' })[0]).toBeEnabled();
    });

    fireEvent.click(screen.getByRole('checkbox', { name: /Uppercase Hex/i }));
    fireEvent.click(screen.getByRole('button', { name: /HMAC Generator/i }));
    expect(screen.getByLabelText('Secret Key')).toBeInTheDocument();
    expect(screen.getByLabelText('Message Payload')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /File Checksum/i }));
    expect(screen.queryByLabelText('Secret Key')).not.toBeInTheDocument();
  });

  it('renders FileChecksumHasher upload, drop, checksum display, error, and copy states', () => {
    const handleFileProcess = vi.fn();
    const handleCopyHash = vi.fn();
    const file = new File(['abc'], 'archive.zip', { type: 'application/zip' });

    const { container, rerender } = render(
      <FileChecksumHasher
        selectedFile={null}
        handleFileProcess={handleFileProcess}
        fileLoading={false}
        fileError={null}
        fileHashes={{}}
        formatHash={(v) => v}
        handleCopyHash={handleCopyHash}
        copiedId={null}
      />
    );

    const input = container.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [file] } });
    expect(handleFileProcess).toHaveBeenCalledWith(file);

    const dropzone = screen.getByText(/Click or drag a file here/i).parentElement!;
    fireEvent.dragOver(dropzone);
    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });
    expect(handleFileProcess).toHaveBeenCalledTimes(2);

    rerender(
      <FileChecksumHasher
        selectedFile={file}
        handleFileProcess={handleFileProcess}
        fileLoading={false}
        fileError="File read failed"
        fileHashes={{ 'SHA-256': 'deadbeef', 'SHA-512': 'cafebabe', 'SHA-1': '' }}
        formatHash={(v) => v.toUpperCase()}
        handleCopyHash={handleCopyHash}
        copiedId="file-SHA-256"
      />
    );

    expect(screen.getByText('archive.zip')).toBeInTheDocument();
    expect(screen.getByText('File read failed')).toBeInTheDocument();
    expect(screen.getByText('DEADBEEF')).toBeInTheDocument();
    expect(screen.getByText('Copied')).toBeInTheDocument();
    expect(screen.getByText('Calculating...')).toBeInTheDocument();

    const copyBtns = screen.getAllByRole('button');
    fireEvent.click(copyBtns[1]);
    expect(handleCopyHash).toHaveBeenCalledWith('file-SHA-512', 'cafebabe');
  });

  it('computes HMAC-SHA256/SHA-512 in HmacHasher and copies result', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<HashGeneratorTool />);

    fireEvent.click(screen.getByRole('button', { name: /HMAC Generator/i }));
    fireEvent.change(screen.getByLabelText('Secret Key'), { target: { value: 'top-secret' } });
    fireEvent.change(screen.getByLabelText('Message Payload'), { target: { value: 'payload' } });
    fireEvent.change(screen.getByLabelText('HMAC Algorithm'), { target: { value: 'SHA-512' } });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Copy HMAC/i })).toBeEnabled();
    });

    fireEvent.click(screen.getByRole('button', { name: /Copy HMAC/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('processes file checksums through HashGeneratorTool and switches back to text mode', async () => {
    const { container } = render(<HashGeneratorTool />);
    fireEvent.click(screen.getByRole('button', { name: /File Checksum/i }));

    const file = new File(['hello hash'], 'test.txt', { type: 'text/plain' });
    const input = container.querySelector('input[type="file"]')!;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('test.txt')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Multi-Hash Digest/i }));
    fireEvent.change(screen.getByLabelText(/Input Plaintext/i), { target: { value: '' } });
    expect(screen.getByLabelText(/Input Plaintext/i)).toHaveValue('');
  });
});
