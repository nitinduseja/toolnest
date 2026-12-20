import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { HttpStatusLookupTool } from './index';

describe('HttpStatusLookupTool', () => {
  it('renders status codes tab and filters by search query and category', () => {
    render(<HttpStatusLookupTool />);

    expect(screen.getByText(/HTTP Protocol Reference/i)).toBeInTheDocument();
    const search = screen.getByPlaceholderText(/Search status code/i);
    fireEvent.change(search, { target: { value: '404' } });
    expect(screen.getByText(/Not Found/i)).toBeInTheDocument();

    fireEvent.change(search, { target: { value: 'nonexistent-xyz' } });
    expect(screen.getByText('No status codes found')).toBeInTheDocument();

    fireEvent.change(search, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: '2xx Success' }));
    expect(screen.getByText(/200/)).toBeInTheDocument();
  }, 15000);

  it('switches to HTTP Headers tab and filters security headers', async () => {
    render(<HttpStatusLookupTool />);

    fireEvent.click(screen.getByRole('button', { name: /HTTP Headers/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Security' }));

    const search = screen.getByPlaceholderText(/Search HTTP header/i);
    fireEvent.change(search, { target: { value: 'nonexistent-hdr' } });
    expect(screen.getByText('No headers found')).toBeInTheDocument();

    fireEvent.change(search, { target: { value: '' } });
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    const copyHeaderBtns = screen.getAllByTitle('Copy header and example value');
    fireEvent.click(copyHeaderBtns[0]);
    await waitFor(() => expect(writeText).toHaveBeenCalled());
  }, 15000);

  it('copies test curl command and status code/name from StatusCodeCard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<HttpStatusLookupTool />);

    const curlBtns = screen.getAllByTitle('Copy test curl command');
    const codeBtns = screen.getAllByTitle('Copy status code and name');
    fireEvent.click(curlBtns[0]);
    fireEvent.click(codeBtns[0]);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(2));
  }, 15000);
});
