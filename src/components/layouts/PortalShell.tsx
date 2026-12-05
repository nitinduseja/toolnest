import React, { useState, Suspense, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import { ResponsiveFloatingNav } from '@/components/navigation/ResponsiveFloatingNav';
import { CommandPalette } from '@/features/command-palette/CommandPalette';
import { ShortcutsModal } from '@/features/shortcuts/ShortcutsModal';
import { useGlobalShortcuts } from '@/features/shortcuts/useGlobalShortcuts';
import { usePageTitle } from '@/hooks/usePageTitle';

export interface PortalOutletContext {
  onOpenCommandPalette: (initialQuery?: string) => void;
  onOpenShortcuts: () => void;
}

export const PortalShell: React.FC = () => {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [paletteInitialQuery, setPaletteInitialQuery] = useState('');
  const { shortcutsOpen, setShortcutsOpen } = useGlobalShortcuts();
  usePageTitle();

  const handleOpenCommandPalette = useCallback((initialQuery = '') => {
    setPaletteInitialQuery(initialQuery);
    setCommandPaletteOpen(true);
  }, []);

  const handleOpenShortcuts = useCallback(() => {
    setShortcutsOpen(true);
  }, [setShortcutsOpen]);

  const outletContext: PortalOutletContext = {
    onOpenCommandPalette: handleOpenCommandPalette,
    onOpenShortcuts: handleOpenShortcuts,
  };

  return (
    <div className="ambient-hero-mesh relative flex min-h-screen flex-col bg-surface antialiased selection:bg-primary-container/20">
      <ResponsiveFloatingNav
        onOpenCommandPalette={() => handleOpenCommandPalette('')}
        onOpenShortcuts={handleOpenShortcuts}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-28 transition-all sm:px-6 sm:pt-6 md:pt-20 md:pb-16 lg:px-8 lg:pt-24">
        <Suspense
          fallback={
            <div className="flex min-h-[50vh] w-full items-center justify-center text-outline">
              <div className="flex flex-col items-center gap-2">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <span className="font-mono text-xs">Loading workspace...</span>
              </div>
            </div>
          }
        >
          <Outlet context={outletContext} />
        </Suspense>
      </main>

      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        initialQuery={paletteInitialQuery}
      />
      <ShortcutsModal isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
};
