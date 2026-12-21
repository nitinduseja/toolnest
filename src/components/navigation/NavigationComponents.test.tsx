import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { CATEGORIES } from '@/registry/categories';
import { RecentPage } from '@/pages/RecentPage';
import { CategoryQuickSheet } from './CategoryQuickSheet';
import { DesktopFloatingNav } from './DesktopFloatingNav';
import { TabletFloatingNav } from './TabletFloatingNav';
import { ResponsiveFloatingNav } from './ResponsiveFloatingNav';

describe('Navigation components', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  it('renders CategoryQuickSheet with dynamic counts and closes on link click', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <CategoryQuickSheet isOpen onClose={onClose} />
      </MemoryRouter>
    );

    expect(
      screen.getByText(
        `Browse all ${ALL_TOOLS.length} tools across ${CATEGORIES.length} disciplines`
      )
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(CATEGORIES[0].name));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders DesktopFloatingNav actions and search trigger outside home route', () => {
    const onOpenCommandPalette = vi.fn();
    const onOpenCategories = vi.fn();
    const onOpenShortcuts = vi.fn();

    render(
      <MemoryRouter initialEntries={['/tools']}>
        <ThemeProvider>
          <DesktopFloatingNav
            onOpenCommandPalette={onOpenCommandPalette}
            onOpenCategories={onOpenCategories}
            onOpenShortcuts={onOpenShortcuts}
          />
        </ThemeProvider>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Categories/i }));
    fireEvent.click(screen.getByRole('button', { name: /Search\.\.\./i }));
    fireEvent.click(screen.getByLabelText('Open keyboard shortcuts'));

    expect(onOpenCategories).toHaveBeenCalledTimes(1);
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);
    expect(onOpenShortcuts).toHaveBeenCalledTimes(1);
  });

  it('renders TabletFloatingNav with search and category controls outside home', () => {
    const onOpenCommandPalette = vi.fn();
    const onOpenCategories = vi.fn();

    render(
      <MemoryRouter initialEntries={['/tools']}>
        <ThemeProvider>
          <TabletFloatingNav
            onOpenCommandPalette={onOpenCommandPalette}
            onOpenCategories={onOpenCategories}
            onOpenShortcuts={vi.fn()}
          />
        </ThemeProvider>
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Categories/i }));
    fireEvent.click(screen.getByLabelText('Search tools'));

    expect(onOpenCategories).toHaveBeenCalledTimes(1);
    expect(onOpenCommandPalette).toHaveBeenCalledTimes(1);
  });

  it('removes DesktopFloatingNav recent dot immediately when clearing history on RecentPage', () => {
    localStorage.setItem('toolnest_recent_tools', JSON.stringify(['json-formatter']));

    render(
      <MemoryRouter initialEntries={['/recent']}>
        <ThemeProvider>
          <DesktopFloatingNav
            onOpenCommandPalette={vi.fn()}
            onOpenCategories={vi.fn()}
            onOpenShortcuts={vi.fn()}
          />
          <RecentPage />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByTestId('recent-activity-dot')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Clear History/i }));
    expect(screen.queryByTestId('recent-activity-dot')).not.toBeInTheDocument();
  });

  it('opens and closes CategoryQuickSheet through ResponsiveFloatingNav', () => {
    render(
      <MemoryRouter initialEntries={['/tools']}>
        <ThemeProvider>
          <ResponsiveFloatingNav onOpenCommandPalette={vi.fn()} onOpenShortcuts={vi.fn()} />
        </ThemeProvider>
      </MemoryRouter>
    );

    const categoriesBtns = screen.getAllByRole('button', { name: /Categories/i });
    fireEvent.click(categoriesBtns[0]);
    expect(
      screen.getByText(
        `Browse all ${ALL_TOOLS.length} tools across ${CATEGORIES.length} disciplines`
      )
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText(CATEGORIES[0].name));
    expect(
      screen.queryByText(
        `Browse all ${ALL_TOOLS.length} tools across ${CATEGORIES.length} disciplines`
      )
    ).not.toBeInTheDocument();
  });
});
