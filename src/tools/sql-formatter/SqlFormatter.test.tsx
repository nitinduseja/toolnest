import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SqlFormatterTool } from './index';

describe('SqlFormatterTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default SQL query and formats with casing and minify options', () => {
    render(
      <MemoryRouter>
        <SqlFormatterTool />
      </MemoryRouter>
    );

    const output = screen.getByPlaceholderText(
      'Formatted query will appear here...'
    ) as HTMLTextAreaElement;
    expect(output.value).toContain('SELECT');

    fireEvent.click(screen.getByRole('button', { name: 'lower' }));
    expect(output.value).toContain('select');

    fireEvent.click(screen.getByRole('button', { name: 'Minify' }));
    expect(output.value).not.toContain('\n');
  });

  it('clears, restores sample, and copies formatted SQL', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <SqlFormatterTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByTitle('Clear SQL'));
    expect(screen.getByPlaceholderText('Paste raw SQL query here...')).toHaveValue('');

    fireEvent.click(screen.getByRole('button', { name: 'Sample' }));
    expect(
      (screen.getByPlaceholderText('Paste raw SQL query here...') as HTMLTextAreaElement).value
        .length
    ).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
