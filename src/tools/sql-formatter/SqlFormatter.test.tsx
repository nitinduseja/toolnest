import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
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

  it('switches casing/indent options, exports SQL, and accepts incoming handoff', async () => {
    const createUrl = URL.createObjectURL;
    const revokeUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:sql-mock');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <SqlFormatterTool />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Preserve' }));
    fireEvent.click(screen.getByRole('button', { name: 'UPPER' }));
    fireEvent.click(screen.getByRole('button', { name: '4 Spaces' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tab' }));
    fireEvent.click(screen.getByRole('button', { name: '2 Spaces' }));

    fireEvent.click(screen.getByRole('button', { name: /Export/i }));
    expect(clickSpy).toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText('Paste raw SQL query here...'), {
      target: { value: 'select id from users' },
    });

    await act(async () => {
      window.dispatchEvent(
        new CustomEvent('toolnest:handoff', {
          detail: {
            sourceToolSlug: 'sql-to-schema',
            targetToolSlug: 'sql-formatter',
            data: 'select * from orders',
            timestamp: Date.now(),
          },
        })
      );
    });
    expect(screen.getByPlaceholderText('Paste raw SQL query here...')).toHaveValue(
      'select * from orders'
    );

    URL.createObjectURL = createUrl;
    URL.revokeObjectURL = revokeUrl;
    clickSpy.mockRestore();
  });
});
