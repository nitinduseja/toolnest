import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import { ToolRouteWrapper } from './ToolRouteWrapper';

describe('ToolRouteWrapper', () => {
  it('renders standalone tool workspace when slug exists in registry', async () => {
    render(
      <MemoryRouter initialEntries={['/tools/base64']}>
        <ThemeProvider>
          <Routes>
            <Route path="/tools/:toolSlug" element={<ToolRouteWrapper />} />
          </Routes>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(await screen.findByPlaceholderText('Enter text to encode...')).toBeInTheDocument();
  });

  it('renders 404 NotFoundPage when slug is unknown', () => {
    render(
      <MemoryRouter initialEntries={['/tools/nonexistent-tool-slug']}>
        <ThemeProvider>
          <Routes>
            <Route path="/tools/:toolSlug" element={<ToolRouteWrapper />} />
          </Routes>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(screen.getByText('Page Not Found')).toBeInTheDocument();
  });
});
