import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CurlConverterTool } from './index';

describe('CurlConverterTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default POST cURL sample and JS Fetch output', () => {
    render(
      <MemoryRouter>
        <CurlConverterTool />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Paste curl command here/i);
    expect((input as HTMLTextAreaElement).value).toContain('https://api.example.com/v1/users');
    const output = screen.getByPlaceholderText(/Parsed code snippet will appear here/i);
    expect((output as HTMLTextAreaElement).value).toContain('fetch(');
  });

  it('switches target languages and applies cURL preset buttons', () => {
    render(
      <MemoryRouter>
        <CurlConverterTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Python' }));
    const output = screen.getByPlaceholderText(
      /Parsed code snippet will appear here/i
    ) as HTMLTextAreaElement;
    expect(output.value).toContain('import requests');

    fireEvent.click(screen.getByRole('button', { name: 'GET Query' }));
    expect(output.value).toContain('requests.get');

    fireEvent.click(screen.getByTitle('Clear cURL command'));
    expect(output.value).toBe('');
  });

  it('copies generated code snippet to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <CurlConverterTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Copy Code/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('applies POST JSON / Basic Auth presets, edits cURL input, and downloads snippet', () => {
    const createObjectUrl = URL.createObjectURL;
    const revokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:curl-snippet');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <CurlConverterTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Basic Auth' }));
    const input = screen.getByPlaceholderText(/Paste curl command here/i) as HTMLTextAreaElement;
    expect(input.value).toContain('basic-auth');

    fireEvent.click(screen.getByRole('button', { name: 'POST JSON' }));
    expect(input.value).toContain('https://api.example.com/v1/users');

    fireEvent.change(input, { target: { value: 'curl https://httpbin.org/get' } });
    fireEvent.click(screen.getByRole('button', { name: 'Go' }));
    fireEvent.click(screen.getByTitle('Download code snippet'));
    expect(URL.createObjectURL).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();

    URL.createObjectURL = createObjectUrl;
    URL.revokeObjectURL = revokeObjectUrl;
  });
});
