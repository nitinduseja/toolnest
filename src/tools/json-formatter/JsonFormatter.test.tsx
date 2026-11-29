import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { JsonFormatter } from './index';

describe('JsonFormatter Component', () => {
  it('prettifies, compacts, validates, and displays syntax errors on invalid JSON', () => {
    render(
      <MemoryRouter>
        <JsonFormatter />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Prettify'));
    const output = screen.getAllByRole('textbox')[1] as HTMLTextAreaElement;
    expect(output.value).toContain('"name": "Toolnest"');

    fireEvent.click(screen.getByText('Compact'));
    expect(output.value).toContain('{"name":"Toolnest"');

    fireEvent.click(screen.getByText('Validate'));
    expect(output.value).toBe('Valid JSON structure.');

    const input = screen.getAllByRole('textbox')[0];
    fireEvent.change(input, { target: { value: '{ broken' } });
    fireEvent.click(screen.getByText('Validate'));
    expect(screen.getByText(/JSON Syntax Error:/)).toBeInTheDocument();
  });

  it('copies JSON output cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <JsonFormatter />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText('Copy'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
