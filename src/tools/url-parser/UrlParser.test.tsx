import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UrlParserTool } from './index';

describe('UrlParser Component', () => {
  it('renders sample URL breakdown and live synchronized banner', () => {
    render(<UrlParserTool />);
    expect(screen.getByText('Live Synchronized URL')).toBeInTheDocument();
    expect(screen.getByDisplayValue(/https?:\/\//)).toBeInTheDocument();
  });

  it('shows error state on malformed URL input and copies reconstructed URL', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<UrlParserTool />);

    const input = screen.getByLabelText('Raw Target URL');
    fireEvent.change(input, { target: { value: 'http://[invalid' } });
    expect(screen.getByText(/Invalid URL/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Reset'));
    fireEvent.click(screen.getByText('Copy'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('edits query parameters, copies param JSON, and copies URL component', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<UrlParserTool />);

    fireEvent.click(screen.getByRole('button', { name: /Add Param/i }));
    const keyInputs = screen.getAllByPlaceholderText('Key');
    const valInputs = screen.getAllByPlaceholderText('Value');
    fireEvent.change(keyInputs[keyInputs.length - 1], { target: { value: 'utm_source' } });
    fireEvent.change(valInputs[valInputs.length - 1], { target: { value: 'docs' } });
    expect(screen.getByText(/utm_source=docs/)).toBeInTheDocument();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[checkboxes.length - 1]);
    expect(screen.queryByText(/utm_source=docs/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Copy JSON/i }));
    await screen.findByRole('button', { name: /Copy JSON/i });
    expect(writeText).toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Copy Hostname'));
    await screen.findByText('Hostname');
    expect(writeText).toHaveBeenCalled();

    const removeButtons = screen.getAllByTitle('Remove parameter');
    fireEvent.click(removeButtons[removeButtons.length - 1]);
  });
});
