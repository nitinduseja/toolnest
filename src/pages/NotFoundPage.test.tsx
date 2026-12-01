import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NotFoundPage } from './NotFoundPage';

describe('NotFoundPage', () => {
  it('renders 404 details with Return Home and Browse Tools links', () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return Home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Browse Tools' })).toHaveAttribute('href', '/tools');
  });

  it('triggers onOpenSearch when provided instead of Browse Tools link', () => {
    const onOpenSearch = vi.fn();
    render(
      <MemoryRouter>
        <NotFoundPage onOpenSearch={onOpenSearch} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Search Tools' }));
    expect(onOpenSearch).toHaveBeenCalledTimes(1);
  });
});
