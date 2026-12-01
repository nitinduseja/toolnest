import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { AllToolsPage } from './AllToolsPage';

describe('AllToolsPage', () => {
  it('renders complete tool catalog and toggles feature/category filters', () => {
    render(
      <MemoryRouter initialEntries={['/tools']}>
        <AllToolsPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Explore Tools' })).toBeInTheDocument();
    expect(screen.getByText(`Showing ${ALL_TOOLS.length} tools`)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /New in v2\.9/i }));
    expect(screen.getByRole('button', { name: 'Clear all filters' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(screen.getByText(`Showing ${ALL_TOOLS.length} tools`)).toBeInTheDocument();
  }, 15000);

  it('reads URL query parameter and allows clearing it', () => {
    render(
      <MemoryRouter initialEntries={['/tools?q=zzzz-no-match']}>
        <AllToolsPage />
      </MemoryRouter>
    );

    expect(screen.getByText('No matching tools found')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }));
    expect(screen.getByText(`Showing ${ALL_TOOLS.length} tools`)).toBeInTheDocument();
  }, 15000);
});
