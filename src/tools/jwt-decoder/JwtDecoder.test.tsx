import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { JwtDecoderTool } from './index';

describe('JwtDecoderTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default sample JWT with decoded Header and Payload panels', () => {
    render(
      <MemoryRouter>
        <JwtDecoderTool />
      </MemoryRouter>
    );

    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Payload (Claims)')).toBeInTheDocument();
    expect(screen.getByText('HMAC-SHA256 Signature Verification')).toBeInTheDocument();
  });

  it('shows error for malformed JWT and restores sample via Load Sample', () => {
    render(
      <MemoryRouter>
        <JwtDecoderTool />
      </MemoryRouter>
    );

    const textarea = screen.getByPlaceholderText(/Paste JWT string/i);
    fireEvent.change(textarea, { target: { value: 'not-a-jwt' } });
    expect(screen.queryByText(/Active Token/i)).not.toBeInTheDocument();
    expect(screen.getByText(/0 chars|1\/3 parts/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Load Sample' }));
    expect(screen.getByText(/Active Token/i)).toBeInTheDocument();
  });

  it('verifies HS256 secret input asynchronously and copies header JSON', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <JwtDecoderTool />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Secret Key/i), {
      target: { value: 'wrong-secret' },
    });
    await screen.findByText(/Signature/i, { selector: 'span.font-semibold' });

    const copyButtons = screen.getAllByRole('button', { name: 'Copy' });
    fireEvent.click(copyButtons[0]);
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
