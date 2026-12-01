import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { PortalShell } from './PortalShell';
import { StandaloneToolLayout } from './StandaloneToolLayout';

describe('Layouts', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders PortalShell navigation and nested route content', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <ThemeProvider>
          <Routes>
            <Route element={<PortalShell />}>
              <Route index element={<div>Portal Index Child</div>} />
            </Route>
          </Routes>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Portal Index Child')).toBeInTheDocument();
  });

  it('renders StandaloneToolLayout header, toggles split view, and stars favorites', () => {
    const tool = ALL_TOOLS[0];
    render(
      <MemoryRouter initialEntries={[`/tools/${tool.slug}`]}>
        <ThemeProvider>
          <StandaloneToolLayout tool={tool}>
            <div>Tool Workspace Body</div>
          </StandaloneToolLayout>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: tool.name })).toBeInTheDocument();
    expect(screen.getByText('Tool Workspace Body')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Add to favorites'));
    expect(screen.getByLabelText('Remove from favorites')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Toggle Dual Tool Split View (Alt+S)'));
    expect(screen.getByText('Close Split')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 's', altKey: true });
    expect(screen.getByText('Split View')).toBeInTheDocument();
  });
});
