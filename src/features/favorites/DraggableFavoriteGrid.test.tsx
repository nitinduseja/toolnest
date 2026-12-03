import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { DraggableFavoriteGrid } from './DraggableFavoriteGrid';

describe('DraggableFavoriteGrid', () => {
  it('reorders cards via step buttons and HTML5 drag/drop events', () => {
    const tools = [ALL_TOOLS[0], ALL_TOOLS[1]];
    const onReorder = vi.fn();
    const onMoveStep = vi.fn();

    render(
      <MemoryRouter>
        <DraggableFavoriteGrid tools={tools} onReorder={onReorder} onMoveStep={onMoveStep} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByLabelText(`Move ${tools[0].name} later`));
    expect(onMoveStep).toHaveBeenCalledWith(tools[0].id, 'down');

    fireEvent.click(screen.getByLabelText(`Move ${tools[1].name} earlier`));
    expect(onMoveStep).toHaveBeenCalledWith(tools[1].id, 'up');

    const card0 = document.querySelector(`[data-favorite-id="${tools[0].id}"]`)!;
    const card1 = document.querySelector(`[data-favorite-id="${tools[1].id}"]`)!;
    const dataTransfer = {
      effectAllowed: 'move',
      dropEffect: 'move',
      setData: vi.fn(),
      getData: vi.fn(() => tools[0].id),
    };

    fireEvent.dragStart(card0, { dataTransfer });
    fireEvent.dragOver(card1, { dataTransfer });
    fireEvent.drop(card1, { dataTransfer });
    fireEvent.dragEnd(card0);

    expect(onReorder).toHaveBeenCalledWith(tools[0].id, tools[1].id);
  });
});
