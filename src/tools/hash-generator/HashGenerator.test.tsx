import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HashGeneratorTool } from './index';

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
});
