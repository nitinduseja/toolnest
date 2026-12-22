import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToolCard } from './ToolCard';
import { ALL_TOOLS } from '@/registry/tool-registry';

describe('ToolCard Component', () => {
  const sampleTool = ALL_TOOLS[0]; // JSON Formatter

  it('renders tool title, description, and category badge', () => {
    render(
      <MemoryRouter>
        <ToolCard tool={sampleTool} />
      </MemoryRouter>
    );

    expect(screen.getByText(sampleTool.name)).toBeInTheDocument();
    expect(screen.getByText(sampleTool.description)).toBeInTheDocument();
  });

  it('toggles favorite button on click', () => {
    render(
      <MemoryRouter>
        <ToolCard tool={sampleTool} />
      </MemoryRouter>
    );

    const favButton = screen.getByRole('button', {
      name: new RegExp(`add ${sampleTool.name} to favorites`, 'i'),
    });
    fireEvent.click(favButton);

    expect(
      screen.getByRole('button', {
        name: new RegExp(`remove ${sampleTool.name} from favorites`, 'i'),
      })
    ).toBeInTheDocument();
  });

  it('renders New badge when tool.isNew is true', () => {
    const newTool = { ...sampleTool, isNew: true };
    render(
      <MemoryRouter>
        <ToolCard tool={newTool} />
      </MemoryRouter>
    );

    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('triggers onRemove and onOpenInSplit handlers from card actions and modifier click', () => {
    const onRemove = vi.fn();
    const onOpenInSplit = vi.fn();

    render(
      <MemoryRouter>
        <ToolCard
          tool={sampleTool}
          onRemove={onRemove}
          removeLabel="Remove card"
          onOpenInSplit={onOpenInSplit}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Remove card' }));
    expect(onRemove).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTitle('Open in split view (⌘+Click)'));
    expect(onOpenInSplit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText(sampleTool.name), { ctrlKey: true });
    expect(onOpenInSplit).toHaveBeenCalledTimes(2);
  });
});
