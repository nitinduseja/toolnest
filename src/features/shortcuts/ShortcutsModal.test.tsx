import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ShortcutsModal } from './ShortcutsModal';

describe('ShortcutsModal', () => {
  it('renders shortcut groups when open and closes on Escape key', () => {
    const onClose = vi.fn();
    const { container, rerender } = render(<ShortcutsModal isOpen={false} onClose={onClose} />);
    expect(container.firstChild).toBeNull();

    rerender(<ShortcutsModal isOpen onClose={onClose} />);
    expect(screen.getByRole('heading', { name: 'Keyboard Shortcuts' })).toBeInTheDocument();
    expect(screen.getByText('General & Navigation')).toBeInTheDocument();
    expect(screen.getByText('Quick Page Jumps')).toBeInTheDocument();
    expect(screen.getByText('Dual Tool Workspace')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
