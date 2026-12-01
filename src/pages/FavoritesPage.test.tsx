import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { FavoritesPage } from './FavoritesPage';

describe('FavoritesPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders empty state when no favorites are stored', () => {
    render(
      <MemoryRouter>
        <FavoritesPage />
      </MemoryRouter>
    );

    expect(screen.getByText('No favorites starred yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Explore All Tools/i })).toBeInTheDocument();
  });

  it('renders pinned tools when favorites exist in localStorage', () => {
    localStorage.setItem('toolnest_favorites', JSON.stringify(['json-formatter', 'base64']));
    render(
      <MemoryRouter>
        <FavoritesPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Starred Favorites' })).toBeInTheDocument();
    expect(screen.getByText(/JSON Formatter/i)).toBeInTheDocument();
  });
});
