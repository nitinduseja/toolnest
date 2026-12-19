import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthEditor } from './AuthEditor';
import { CodeSnippetModal } from './CodeSnippetModal';
import { ResponseViewer } from './ResponseViewer';
import { RequestUrlBar } from './RequestUrlBar';
import * as clipboard from '@/lib/clipboard';
import type { ApiRequest, ApiResponse } from './types';

function makeRequest(overrides: Partial<ApiRequest> = {}): ApiRequest {
  return {
    id: 'req-1',
    method: 'POST',
    url: 'https://api.example.com/v1/items',
    params: [],
    headers: [{ id: 'h1', key: 'Accept', value: 'application/json', enabled: true }],
    auth: { type: 'none' },
    bodyType: 'json',
    bodyContent: '{"hello":"world"}',
    formParams: [],
    ...overrides,
  };
}

describe('AuthEditor', () => {
  it('switches across none, bearer, basic, and apikey auth configurations', () => {
    const onChange = vi.fn();
    const { rerender } = render(<AuthEditor auth={{ type: 'none' }} onChange={onChange} />);

    expect(screen.getByText(/does not include any authorization credentials/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Bearer Token' }));
    expect(onChange).toHaveBeenCalledWith({ type: 'bearer' });

    rerender(<AuthEditor auth={{ type: 'bearer', bearerToken: '' }} onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText(/eyJhbGciOi/i), { target: { value: 'tok123' } });
    expect(onChange).toHaveBeenLastCalledWith({ type: 'bearer', bearerToken: 'tok123' });

    rerender(
      <AuthEditor auth={{ type: 'basic', basicUser: '', basicPassword: '' }} onChange={onChange} />
    );
    fireEvent.change(screen.getByPlaceholderText('admin'), { target: { value: 'root' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'pass' } });

    rerender(
      <AuthEditor
        auth={{ type: 'apikey', apiKeyName: '', apiKeyValue: '', apiKeyLocation: 'header' }}
        onChange={onChange}
      />
    );
    fireEvent.change(screen.getByPlaceholderText('X-API-Key'), { target: { value: 'X-Auth' } });
    fireEvent.change(screen.getByPlaceholderText('secret_key_...'), { target: { value: 'sec' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'query' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ type: 'apikey', apiKeyLocation: 'query' })
    );
  });
});

describe('CodeSnippetModal', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('switches snippet languages and copies generated client code', async () => {
    const copySpy = vi.spyOn(clipboard, 'copyToClipboard').mockResolvedValue(true);
    const onClose = vi.fn();
    const req = makeRequest();

    const { container, rerender } = render(
      <CodeSnippetModal isOpen={false} request={req} onClose={onClose} />
    );
    expect(container.firstChild).toBeNull();

    rerender(<CodeSnippetModal isOpen request={req} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Python (requests)' }));
    fireEvent.click(screen.getByRole('button', { name: 'cURL' }));
    expect(container.querySelector('pre')?.textContent).toContain('curl');

    fireEvent.click(screen.getByRole('button', { name: /Copy Code/i }));
    await waitFor(() => expect(copySpy).toHaveBeenCalled());
    await screen.findByText('Copied');
  });
});

describe('ResponseViewer', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading, empty, CORS error, headers, tests, copy, and download states', async () => {
    const copySpy = vi.spyOn(clipboard, 'copyToClipboard').mockResolvedValue(true);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:resp');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { rerender } = render(<ResponseViewer response={null} isLoading />);
    expect(screen.getByText('Sending HTTP request...')).toBeInTheDocument();

    rerender(<ResponseViewer response={null} isLoading={false} />);
    expect(screen.getByText('No response yet')).toBeInTheDocument();

    const resp: ApiResponse = {
      status: 403,
      statusText: 'Forbidden',
      timeMs: 85,
      sizeBytes: 2048,
      headers: { 'content-type': 'application/json' },
      body: '{"error":"blocked"}',
      isJson: true,
      isCorsError: true,
      assertionResults: [
        { id: 'a1', label: 'Status 200', passed: false, actual: '403' },
        { id: 'a2', label: 'Is JSON', passed: true, actual: 'true' },
      ],
    };

    rerender(<ResponseViewer response={resp} isLoading={false} />);
    expect(screen.getByText('403 Forbidden')).toBeInTheDocument();
    expect(screen.getByText(/Browser CORS/i)).toBeInTheDocument();
    expect(screen.getByText('Tests: 1/2 passed')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Raw Body' }));
    expect(screen.getByText('{"error":"blocked"}')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Headers \(1\)/i }));
    expect(screen.getByText('content-type:')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Test Results \(1\/2\)/i }));
    expect(screen.getByText('Status 200')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Copy/i }));
    await waitFor(() => expect(copySpy).toHaveBeenCalledWith('{"error":"blocked"}'));

    fireEvent.click(screen.getByRole('button', { name: /Save/i }));
    expect(clickSpy).toHaveBeenCalled();
  });
});

describe('RequestUrlBar', () => {
  it('triggers action buttons, environment/sample/method selects, and Enter key send', () => {
    const callbacks = {
      onMethodChange: vi.fn(),
      onUrlChange: vi.fn(),
      onSend: vi.fn(),
      onOpenCodeSnippet: vi.fn(),
      onOpenWebhookSigner: vi.fn(),
      onOpenImport: vi.fn(),
      onOpenHistory: vi.fn(),
      onSelectSample: vi.fn(),
      onSelectEnv: vi.fn(),
      onOpenEnvModal: vi.fn(),
    };

    const { container } = render(
      <RequestUrlBar
        method="GET"
        url="https://api.example.com"
        isLoading={false}
        environments={[{ id: 'e1', name: 'Prod', variables: [] }]}
        activeEnvId=""
        {...callbacks}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /History/i }));
    fireEvent.click(screen.getByRole('button', { name: /Import/i }));
    fireEvent.click(screen.getByRole('button', { name: /Code/i }));
    fireEvent.click(screen.getByRole('button', { name: /Webhook/i }));
    fireEvent.click(screen.getByTitle('Manage environments'));

    expect(callbacks.onOpenHistory).toHaveBeenCalled();
    expect(callbacks.onOpenImport).toHaveBeenCalled();
    expect(callbacks.onOpenCodeSnippet).toHaveBeenCalled();
    expect(callbacks.onOpenWebhookSigner).toHaveBeenCalled();
    expect(callbacks.onOpenEnvModal).toHaveBeenCalled();

    const selects = container.querySelectorAll('select');
    fireEvent.change(selects[0], { target: { value: 'e1' } });
    expect(callbacks.onSelectEnv).toHaveBeenCalledWith('e1');

    fireEvent.change(selects[2], { target: { value: 'PUT' } });
    expect(callbacks.onMethodChange).toHaveBeenCalledWith('PUT');

    const urlInput = screen.getByPlaceholderText(/https:\/\/api\.example\.com/i);
    fireEvent.change(urlInput, { target: { value: 'https://api.example.com/v2' } });
    expect(callbacks.onUrlChange).toHaveBeenCalledWith('https://api.example.com/v2');

    fireEvent.keyDown(urlInput, { key: 'Enter' });
    expect(callbacks.onSend).toHaveBeenCalled();
  });
});
