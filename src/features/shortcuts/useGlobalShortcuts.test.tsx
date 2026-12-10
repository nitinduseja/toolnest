import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { isInputField, useGlobalShortcuts } from './useGlobalShortcuts';

const ShortcutHarness: React.FC = () => {
  const { shortcutsOpen, setShortcutsOpen } = useGlobalShortcuts();
  const location = useLocation();
  return (
    <div>
      <span data-testid="path">{location.pathname}</span>
      <span data-testid="open">{String(shortcutsOpen)}</span>
      <button type="button" onClick={() => setShortcutsOpen(false)}>
        Close
      </button>
      <input aria-label="Sample field" />
    </div>
  );
};

describe('useGlobalShortcuts', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('identifies input elements correctly', () => {
    const input = document.createElement('input');
    const textarea = document.createElement('textarea');
    const select = document.createElement('select');
    const div = document.createElement('div');

    expect(isInputField(input)).toBe(true);
    expect(isInputField(textarea)).toBe(true);
    expect(isInputField(select)).toBe(true);
    expect(isInputField(div)).toBe(false);
    expect(isInputField(null)).toBe(false);
  });

  it('toggles shortcuts modal with ? and Ctrl+/ outside inputs and ignores keys inside inputs', () => {
    render(
      <MemoryRouter>
        <ShortcutHarness />
      </MemoryRouter>
    );

    expect(screen.getByTestId('open').textContent).toBe('false');

    fireEvent.keyDown(window, { key: '?' });
    expect(screen.getByTestId('open').textContent).toBe('true');

    fireEvent.keyDown(window, { key: '/', ctrlKey: true });
    expect(screen.getByTestId('open').textContent).toBe('false');

    const field = screen.getByLabelText('Sample field');
    fireEvent.keyDown(field, { key: '?' });
    expect(screen.getByTestId('open').textContent).toBe('false');
  });

  it('navigates with g+key chords and clears pending chord after 1000ms timeout', () => {
    vi.useFakeTimers();

    render(
      <MemoryRouter initialEntries={['/initial']}>
        <ShortcutHarness />
      </MemoryRouter>
    );

    const triggerChord = (targetKey: string) => {
      fireEvent.keyDown(window, { key: 'g' });
      fireEvent.keyDown(window, { key: targetKey });
    };

    triggerChord('h');
    expect(screen.getByTestId('path').textContent).toBe('/');

    triggerChord('a');
    expect(screen.getByTestId('path').textContent).toBe('/tools');

    triggerChord('f');
    expect(screen.getByTestId('path').textContent).toBe('/favorites');

    triggerChord('r');
    expect(screen.getByTestId('path').textContent).toBe('/recent');

    triggerChord('s');
    expect(screen.getByTestId('path').textContent).toBe('/settings');

    // Timed-out 'g' chord does not navigate
    fireEvent.keyDown(window, { key: 'g' });
    act(() => {
      vi.advanceTimersByTime(1100);
    });
    fireEvent.keyDown(window, { key: 'h' });
    expect(screen.getByTestId('path').textContent).toBe('/settings');
  });
});
