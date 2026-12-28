import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { JsonToTypescriptTool } from './index';

describe('JsonToTypescriptTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders sample JSON payload and generates TypeScript interfaces', () => {
    render(
      <MemoryRouter>
        <JsonToTypescriptTool />
      </MemoryRouter>
    );

    const output = screen.getByPlaceholderText(
      /Generated TypeScript interfaces or Zod schema/i
    ) as HTMLTextAreaElement;
    expect(output.value).toContain('export interface User');
    expect(screen.getByLabelText('Root Name:')).toHaveValue('User');
  });

  it('switches to Zod Schema, updates root name, and flags invalid JSON', () => {
    render(
      <MemoryRouter>
        <JsonToTypescriptTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Zod Schema' }));
    expect(screen.getByText('Generated Zod Schema')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Root Name:'), { target: { value: 'Account' } });
    const output = screen.getByPlaceholderText(
      /Generated TypeScript interfaces or Zod schema/i
    ) as HTMLTextAreaElement;
    expect(output.value).toContain('Account');

    fireEvent.change(screen.getByPlaceholderText(/Paste raw JSON object/i), {
      target: { value: '{broken' },
    });
    expect(output.value).toBe('');
  });

  it('copies generated code to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <JsonToTypescriptTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Copy Code/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('switches to TS Type, toggles export, downloads, clears/loads sample, and handles handoff', async () => {
    const createUrl = URL.createObjectURL;
    const revokeUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:ts-mock');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <JsonToTypescriptTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'TS Type' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Export Declarations/i }));
    expect(
      (screen.getByPlaceholderText(/Generated TypeScript/i) as HTMLTextAreaElement).value
    ).toContain('type User =');

    fireEvent.click(screen.getByTitle('Download Typescript file'));
    expect(clickSpy).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'TS Interface' }));
    fireEvent.click(screen.getByTitle('Clear Input'));
    expect(screen.getByPlaceholderText(/Paste raw JSON object/i)).toHaveValue('');

    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(
      (screen.getByPlaceholderText(/Paste raw JSON object/i) as HTMLTextAreaElement).value
    ).toContain('alex_developer');

    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('toolnest:handoff', {
          detail: {
            sourceToolSlug: 'json-formatter',
            targetToolSlug: 'json-to-typescript',
            data: '{"ping":true}',
            timestamp: Date.now(),
          },
        })
      );
    });
    expect(screen.getByPlaceholderText(/Paste raw JSON object/i)).toHaveValue('{"ping":true}');

    URL.createObjectURL = createUrl;
    URL.revokeObjectURL = revokeUrl;
    clickSpy.mockRestore();
  });
});
