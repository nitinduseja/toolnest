import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { HeroSearchBar } from './HeroSearchBar';

const LocationProbe = () => {
  const loc = useLocation();
  return <div data-testid="loc-probe">{loc.pathname + loc.search}</div>;
};

describe('HeroSearchBar Component', () => {
  it('renders search input and quick pick chips', () => {
    const handleOpenCommandPalette = vi.fn();
    render(
      <MemoryRouter>
        <HeroSearchBar onOpenCommandPalette={handleOpenCommandPalette} />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Search 36\+ tools/i);
    expect(input).toBeInTheDocument();
    expect(screen.getByText('JSON Formatter')).toBeInTheDocument();
    expect(screen.getByText('Regex Tester')).toBeInTheDocument();
  });

  it('displays matching dropdown suggestions when typing', () => {
    render(
      <MemoryRouter>
        <HeroSearchBar onOpenCommandPalette={() => {}} />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Search 36\+ tools/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'uuid' } });

    expect(screen.getByText('Matching Tools')).toBeInTheDocument();
    expect(screen.getAllByText('UUID Generator').length).toBeGreaterThanOrEqual(1);
  });

  it('clears query when clicking clear button', () => {
    render(
      <MemoryRouter>
        <HeroSearchBar onOpenCommandPalette={() => {}} />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Search 36\+ tools/i);
    fireEvent.change(input, { target: { value: 'test' } });
    expect(input).toHaveValue('test');

    const clearBtn = screen.getByLabelText('Clear search input');
    fireEvent.click(clearBtn);
    expect(input).toHaveValue('');
  });

  it('triggers onOpenCommandPalette when submitting an empty search', () => {
    const handleOpenCommandPalette = vi.fn();
    render(
      <MemoryRouter>
        <HeroSearchBar onOpenCommandPalette={handleOpenCommandPalette} />
      </MemoryRouter>
    );

    const searchBtn = screen.getByRole('button', { name: 'Search' });
    fireEvent.click(searchBtn);
    expect(handleOpenCommandPalette).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard navigation, query submit, Escape, and outside click', () => {
    render(
      <MemoryRouter>
        <HeroSearchBar onOpenCommandPalette={vi.fn()} />
        <LocationProbe />
        <div data-testid="outside-area">Outside</div>
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Search 36\+ tools/i);
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'json' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByTestId('loc-probe').textContent).toMatch(/^\/tools\//);

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'hash' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(screen.getByTestId('loc-probe')).toHaveTextContent('/tools?q=hash');

    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByText('Matching Tools')).not.toBeInTheDocument();

    fireEvent.focus(input);
    fireEvent.mouseDown(screen.getByTestId('outside-area'));
    expect(screen.queryByText('Matching Tools')).not.toBeInTheDocument();
  });
});
