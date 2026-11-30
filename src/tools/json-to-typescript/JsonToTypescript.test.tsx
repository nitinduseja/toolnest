import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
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
});
