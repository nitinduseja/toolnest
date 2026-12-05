import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ToolDefinition } from '@/registry/types';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { StandaloneToolHeader } from './StandaloneToolHeader';
import { SplitPaneContainer } from '@/features/split-view/SplitPaneContainer';
import {
  getStoredSecondarySlug,
  saveStoredSecondarySlug,
} from '@/features/split-view/splitViewLogic';
import { useRecentTools } from '@/features/recent-tools/useRecentTools';
import { CommandPalette } from '@/features/command-palette/CommandPalette';
import { ShortcutsModal } from '@/features/shortcuts/ShortcutsModal';
import { WorkspaceModal } from '@/features/workspaces/WorkspaceModal';
import { useGlobalShortcuts } from '@/features/shortcuts/useGlobalShortcuts';
import { usePageTitle } from '@/hooks/usePageTitle';

interface StandaloneToolLayoutProps {
  tool: ToolDefinition;
  children: React.ReactNode;
}

export const StandaloneToolLayout: React.FC<StandaloneToolLayoutProps> = ({ tool, children }) => {
  usePageTitle();
  const [searchParams] = useSearchParams();
  const { addRecentTool } = useRecentTools();
  const [splitOverride, setSplitOverride] = useState<{
    param: string | null;
    isSplit: boolean;
    secondarySlug: string;
  } | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [workspaceModalOpen, setWorkspaceModalOpen] = useState(false);
  const { shortcutsOpen, setShortcutsOpen } = useGlobalShortcuts();

  const splitParam = searchParams.get('split');
  const validSplitParam =
    splitParam && ALL_TOOLS.some((t) => t.slug === splitParam) ? splitParam : null;
  const activeSplitOverride = splitOverride?.param === splitParam ? splitOverride : null;
  const isSplit = activeSplitOverride ? activeSplitOverride.isSplit : Boolean(validSplitParam);
  const secondarySlug =
    activeSplitOverride?.secondarySlug ?? validSplitParam ?? getStoredSecondarySlug();

  const updateSplitState = (nextSplit: boolean, nextSlug = secondarySlug) => {
    setSplitOverride({
      param: splitParam,
      isSplit: nextSplit,
      secondarySlug: nextSlug,
    });
  };

  useEffect(() => {
    if (validSplitParam) {
      saveStoredSecondarySlug(validSplitParam);
    }
  }, [validSplitParam]);

  useEffect(() => {
    addRecentTool(tool.id);
  }, [tool.id, addRecentTool]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setSplitOverride((prev) => {
          const currentSplit = prev?.param === splitParam ? prev.isSplit : Boolean(validSplitParam);
          const currentSlug =
            prev?.param === splitParam
              ? prev.secondarySlug
              : (validSplitParam ?? getStoredSecondarySlug());
          return {
            param: splitParam,
            isSplit: !currentSplit,
            secondarySlug: currentSlug,
          };
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [splitParam, validSplitParam]);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-surface text-on-surface antialiased">
      <StandaloneToolHeader
        tool={tool}
        isSplit={isSplit}
        onToggleSplit={() => updateSplitState(!isSplit)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenShortcuts={() => setShortcutsOpen(true)}
        onOpenWorkspaces={() => setWorkspaceModalOpen(true)}
      />

      <main className="w-full flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {isSplit ? (
          <SplitPaneContainer
            currentToolId={tool.id}
            secondarySlug={secondarySlug}
            onSelectSlug={(slug) => {
              updateSplitState(true, slug);
              saveStoredSecondarySlug(slug);
            }}
            onClose={() => updateSplitState(false)}
          >
            {children}
          </SplitPaneContainer>
        ) : (
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        )}
      </main>

      <CommandPalette open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen} />
      <ShortcutsModal isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <WorkspaceModal
        isOpen={workspaceModalOpen}
        onClose={() => setWorkspaceModalOpen(false)}
        currentToolSlug={tool.slug}
        currentSecondarySlug={secondarySlug}
        isSplit={isSplit}
      />
    </div>
  );
};
