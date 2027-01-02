import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useOutletContext } from 'react-router-dom';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { PortalShell, type PortalOutletContext } from './PortalShell';
import { StandaloneToolLayout } from './StandaloneToolLayout';

const OutletTriggerChild = () => {
  const { onOpenCommandPalette, onOpenShortcuts } = useOutletContext<PortalOutletContext>();
  return (
    <div>
      <span>Portal Index Child</span>
      <button type="button" onClick={() => onOpenCommandPalette('json')}>
        Trigger Palette
      </button>
      <button type="button" onClick={onOpenShortcuts}>
        Trigger Shortcuts
      </button>
    </div>
  );
};

describe('Layouts', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders PortalShell navigation, nested route content, palette, and shortcuts modal', () => {
    render(
      <MemoryRouter initialEntries={['/tools']}>
        <ThemeProvider>
          <Routes>
            <Route element={<PortalShell />}>
              <Route path="/tools" element={<OutletTriggerChild />} />
            </Route>
          </Routes>
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Portal Index Child')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Trigger Palette' }));
    expect(screen.getByDisplayValue('json')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close command palette' }));

    fireEvent.click(screen.getByRole('button', { name: 'Trigger Shortcuts' }));
    expect(screen.getByRole('heading', { name: 'Keyboard Shortcuts' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('heading', { name: 'Keyboard Shortcuts' })).not.toBeInTheDocument();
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
