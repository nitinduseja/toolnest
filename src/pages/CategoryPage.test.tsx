import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { CategoryPage } from './CategoryPage';

describe('CategoryPage', () => {
  it('renders category header and filters tools by inline search query', () => {
    render(
      <MemoryRouter initialEntries={['/category/developer-tools']}>
        <Routes>
          <Route path="/category/:categorySlug" element={<CategoryPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Developer Tools' })).toBeInTheDocument();
    const search = screen.getByPlaceholderText('Search Developer Tools...');
    fireEvent.change(search, { target: { value: 'zzzz-unmatched' } });
    expect(screen.getByText(/No tools in/i)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Clear search input'));
    expect(screen.queryByText(/No tools in/i)).not.toBeInTheDocument();
  });

  it('renders friendly fallback when category slug is unknown', () => {
    render(
      <MemoryRouter initialEntries={['/category/nonexistent-cat']}>
        <Routes>
          <Route path="/category/:categorySlug" element={<CategoryPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Category Not Found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to All Tools/i })).toBeInTheDocument();
  });
});
