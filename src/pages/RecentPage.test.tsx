import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RecentPage } from './RecentPage';

describe('RecentPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders empty state when no recent tools exist', () => {
    render(
      <MemoryRouter>
        <RecentPage />
      </MemoryRouter>
    );

    expect(screen.getByText('No recent tools visited')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Browse Catalog/i })).toBeInTheDocument();
  });

  it('renders recently visited tools and clears history cleanly', () => {
    localStorage.setItem('toolnest_recent_tools', JSON.stringify(['uuid-generator', 'base64']));
    render(
      <MemoryRouter>
        <RecentPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Recent History' })).toBeInTheDocument();
    expect(screen.getByText(/UUID Generator/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear History' }));
    expect(screen.getByText('No recent tools visited')).toBeInTheDocument();
  });
});
