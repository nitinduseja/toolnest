import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CssLayoutBuilderTool } from './index';

describe('CssLayoutBuilderTool', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('renders default tool title, controls, and canvas', () => {
    render(<CssLayoutBuilderTool />);
    expect(screen.getByText('CSS Flexbox & Grid Playground')).toBeInTheDocument();
    expect(screen.getByTestId('layout-container')).toBeInTheDocument();
    expect(screen.getByText(/Canvas \(4 items\)/i)).toBeInTheDocument();
  });

  it('toggles between Flexbox and CSS Grid modes', () => {
    render(<CssLayoutBuilderTool />);

    const gridBtn = screen.getByRole('button', { name: 'CSS Grid' });
    fireEvent.click(gridBtn);

    expect(screen.getByText('Columns (grid-cols)')).toBeInTheDocument();

    const flexBtn = screen.getByRole('button', { name: 'Flexbox' });
    fireEvent.click(flexBtn);

    expect(screen.getByText('flex-direction')).toBeInTheDocument();
  });

  it('adds and removes canvas items', () => {
    render(<CssLayoutBuilderTool />);

    const addBtn = screen.getByRole('button', { name: /Add Item/i });
    fireEvent.click(addBtn);

    expect(screen.getByText(/Canvas \(5 items\)/i)).toBeInTheDocument();

    const removeBtn = screen.getByTitle('Remove item');
    fireEvent.click(removeBtn);

    expect(screen.getByText(/Canvas \(4 items\)/i)).toBeInTheDocument();
  });

  it('switches code tabs between CSS and Tailwind', () => {
    render(<CssLayoutBuilderTool />);

    const tailwindTab = screen.getByRole('button', { name: 'Tailwind' });
    fireEvent.click(tailwindTab);

    expect(screen.getByText(/flex flex-row/i)).toBeInTheDocument();
  });

  it('updates FlexControls direction, justify, align, wrap, and gap controls', () => {
    const { container } = render(<CssLayoutBuilderTool />);

    fireEvent.click(screen.getByRole('button', { name: 'column' }));
    fireEvent.click(screen.getByRole('button', { name: 'wrap' }));

    const selects = container.querySelectorAll('select');
    fireEvent.change(selects[0], { target: { value: 'space-between' } });
    fireEvent.change(selects[1], { target: { value: 'center' } });

    const gapSlider = container.querySelector('input[type="range"]')!;
    fireEvent.change(gapSlider, { target: { value: '24' } });
    expect(screen.getByText('24px')).toBeInTheDocument();
  });

  it('switches to CSS Grid and exercises all GridControls inputs', () => {
    const { container } = render(<CssLayoutBuilderTool />);
    fireEvent.click(screen.getByRole('button', { name: /CSS Grid/i }));

    const sliders = container.querySelectorAll('input[type="range"]');
    fireEvent.change(sliders[0], { target: { value: '4' } });
    expect(screen.getByText('4 cols')).toBeInTheDocument();

    fireEvent.change(sliders[1], { target: { value: '20' } });
    expect(screen.getByText('20px')).toBeInTheDocument();

    const centerBtns = screen.getAllByRole('button', { name: 'center' });
    fireEvent.click(centerBtns[0]);
    fireEvent.click(centerBtns[1]);

    const generatedCss = container.querySelector('pre')?.textContent ?? '';
    expect(generatedCss).toContain('grid-template-columns: repeat(4, minmax(0, 1fr))');
    expect(generatedCss).toContain('justify-items: center');
    expect(generatedCss).toContain('align-items: center');
  });

  it('applies presets, copies generated code, switches code tabs, and resets layout', async () => {
    render(<CssLayoutBuilderTool />);

    fireEvent.click(screen.getByRole('button', { name: 'Tailwind' }));
    fireEvent.click(screen.getByRole('button', { name: 'CSS' }));
    fireEvent.click(screen.getByRole('button', { name: /^Copy$/i }));
    await screen.findByText('Copied!');
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    // Select a grid preset and reset back to default flex
    fireEvent.click(screen.getByRole('button', { name: /3-Column Card Grid/i }));
    expect(screen.getByText('Columns (grid-cols)')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Reset'));
    expect(screen.getByText(/Canvas \(4 items\)/i)).toBeInTheDocument();
  });
});
