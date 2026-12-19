import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RegexTesterTool } from './index';

describe('RegexTesterTool', () => {
  it('renders default email regex pattern and highlights matches', () => {
    render(<RegexTesterTool />);

    expect(screen.getByText(/Valid pattern • 2 matches found/i)).toBeInTheDocument();
    expect(screen.getByText('2 matches')).toBeInTheDocument();
  });

  it('switches to Visualizer and Replace tabs and flags invalid syntax', () => {
    render(<RegexTesterTool />);

    fireEvent.click(screen.getByRole('button', { name: /Syntax Visualizer/i }));
    expect(
      screen.queryByPlaceholderText('Type or paste test string here...')
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Substitution \/ Replace/i }));
    fireEvent.click(screen.getByRole('button', { name: /Match & In-Place Highlighting/i }));

    fireEvent.click(screen.getByTitle('Flag: i'));
    const patternInput = screen.getByPlaceholderText('Enter regex pattern...');
    fireEvent.change(patternInput, { target: { value: '[unclosed' } });
    expect(screen.queryByText(/Valid pattern/i)).not.toBeInTheDocument();
  });

  it('clears test string input cleanly', () => {
    render(<RegexTesterTool />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear Text' }));
    expect(screen.getByText('0 matches')).toBeInTheDocument();
  });

  it('updates replacement inputs and copies substituted output in RegexReplacePanel', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<RegexTesterTool />);

    fireEvent.click(screen.getByRole('button', { name: /Substitution \/ Replace/i }));
    fireEvent.change(screen.getByPlaceholderText('Type test string...'), {
      target: { value: 'Contact dev@toolnest.app now' },
    });
    fireEvent.change(screen.getByPlaceholderText('Replacement string...'), {
      target: { value: '[HIDDEN]' },
    });

    expect(screen.getByText('Contact [HIDDEN] now')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Copy Result/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith('Contact [HIDDEN] now');
  });

  it('opens RegexCheatSheet, copies token, and inserts token into pattern', () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<RegexTesterTool />);

    fireEvent.click(screen.getByRole('button', { name: /Regex Quick Reference & Cheat Sheet/i }));
    expect(screen.getByText('Character Classes')).toBeInTheDocument();

    const copyTokenBtns = screen.getAllByTitle('Copy token');
    fireEvent.click(copyTokenBtns[0]);
    expect(writeText).toHaveBeenCalledWith('\\d');

    fireEvent.click(screen.getByText('Any digit [0-9]'));
    const patternInput = screen.getByPlaceholderText('Enter regex pattern...') as HTMLInputElement;
    expect(patternInput.value).toContain('\\d');
  });
});
