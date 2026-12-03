import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SplitPaneContainer } from './SplitPaneContainer';

describe('SplitPaneContainer', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders primary child, adjusts ratio via preset buttons and keyboard', () => {
    render(
      <SplitPaneContainer
        currentToolId="json-formatter"
        secondarySlug="base64"
        onSelectSlug={vi.fn()}
        onClose={vi.fn()}
      >
        <div>Primary Child</div>
      </SplitPaneContainer>
    );

    expect(screen.getByText('Primary Child')).toBeInTheDocument();
    const divider = screen.getByRole('separator', { name: 'Resize split workspace panes' });
    expect(divider).toHaveAttribute('aria-valuenow', '50');

    fireEvent.click(screen.getByRole('button', { name: '30/70' }));
    expect(divider).toHaveAttribute('aria-valuenow', '30');

    fireEvent.keyDown(divider, { key: 'ArrowRight' });
    expect(divider).toHaveAttribute('aria-valuenow', '35');

    fireEvent.keyDown(divider, { key: 'ArrowLeft' });
    expect(divider).toHaveAttribute('aria-valuenow', '30');

    fireEvent.doubleClick(divider);
    expect(divider).toHaveAttribute('aria-valuenow', '50');

    fireEvent.pointerDown(divider);
    fireEvent.pointerMove(window, { clientX: 600 });
    fireEvent.pointerUp(window);
  });
});
