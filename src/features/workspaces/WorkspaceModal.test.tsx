import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CURATED_WORKSPACES } from './workspaceLogic';
import { WorkspaceModal } from './WorkspaceModal';

describe('WorkspaceModal', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns null when closed and lists curated presets when open', () => {
    const { container, rerender } = render(
      <MemoryRouter>
        <WorkspaceModal isOpen={false} onClose={vi.fn()} />
      </MemoryRouter>
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <MemoryRouter>
        <WorkspaceModal isOpen onClose={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByText('Multi-Tool Workspaces')).toBeInTheDocument();
    expect(screen.getByText(`Curated Presets (${CURATED_WORKSPACES.length})`)).toBeInTheDocument();
  });

  it('saves, deletes, and launches custom or curated workspaces', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <WorkspaceModal
          isOpen
          onClose={onClose}
          currentToolSlug="json-formatter"
          currentSecondarySlug="json-to-typescript"
          isSplit
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Save Layout/i }));
    fireEvent.change(screen.getByPlaceholderText(/Workspace Name/i), {
      target: { value: 'API Pair' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Brief description/i), {
      target: { value: 'JSON and schema flow' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Workspace' }));

    expect(screen.getByText('Your Saved Workspaces (1)')).toBeInTheDocument();
    expect(screen.getByText('API Pair')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Delete workspace'));
    expect(screen.queryByText('API Pair')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText(CURATED_WORKSPACES[0].name));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
