import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GradientGenerator } from './index';

describe('GradientGenerator Component', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('renders header title and presets', () => {
    render(<GradientGenerator />);
    expect(screen.getByText('CSS Gradient & Mesh Studio')).toBeInTheDocument();
    expect(screen.getByText('Sunset Vibes')).toBeInTheDocument();
    expect(screen.getByText('Cyberpunk Neon')).toBeInTheDocument();
  });

  it('switches gradient type to radial and updates controls', () => {
    render(<GradientGenerator />);
    const radialBtn = screen.getByRole('button', { name: /radial/i });
    fireEvent.click(radialBtn);
    expect(screen.getByText('Radial Shape')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /circle/i })).toBeInTheDocument();
  });

  it('switches gradient type to conic', () => {
    render(<GradientGenerator />);
    const conicBtn = screen.getByRole('button', { name: /conic/i });
    fireEvent.click(conicBtn);
    expect(screen.getByLabelText(/Angle/i)).toBeInTheDocument();
  });

  it('allows adding a new color stop', () => {
    render(<GradientGenerator />);
    const addBtn = screen.getByText('+ Add Color Stop');
    fireEvent.click(addBtn);
    expect(screen.getByText('Color Stops (3/8)')).toBeInTheDocument();
  });

  it('selects preset gradient and updates style', () => {
    render(<GradientGenerator />);
    const sunsetBtn = screen.getByText('Sunset Vibes');
    fireEvent.click(sunsetBtn);
    const canvas = screen.getByTestId('gradient-canvas');
    expect(canvas.style.background).toContain('linear-gradient');
  });

  it('switches code formats and triggers copy', async () => {
    render(<GradientGenerator />);
    const twBtn = screen.getByRole('button', { name: /tailwind/i });
    fireEvent.click(twBtn);
    expect(screen.getByText(/bg-\[linear-gradient/i)).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /Copy Code/i });
    await act(async () => {
      fireEvent.click(copyBtn);
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('edits ColorStopControls color, hex, position slider, and deletes a stop', () => {
    render(<GradientGenerator />);

    fireEvent.click(screen.getByText('+ Add Color Stop'));
    expect(screen.getByText('Color Stops (3/8)')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Color stop 1'), { target: { value: '#112233' } });
    fireEvent.change(screen.getByLabelText('Hex stop 2'), { target: { value: '#445566' } });
    fireEvent.change(screen.getByLabelText('Position stop 1'), { target: { value: '15' } });
    expect(screen.getByText('15%')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Delete stop 3'));
    expect(screen.getByText('Color Stops (2/8)')).toBeInTheDocument();
  });

  it('adjusts radial shape, gradient angle slider, aspect ratios, and randomize button', () => {
    render(<GradientGenerator />);

    fireEvent.click(screen.getByRole('button', { name: /radial/i }));
    fireEvent.click(screen.getByRole('button', { name: /ellipse/i }));

    fireEvent.click(screen.getByRole('button', { name: /linear/i }));
    fireEvent.click(screen.getByRole('button', { name: '+45°' }));
    const angleInput = screen.getByLabelText(/Angle/i);
    fireEvent.change(angleInput, { target: { value: '225' } });
    expect(screen.getByText('Angle (225°)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Banner' }));
    fireEvent.click(screen.getByRole('button', { name: 'Square' }));
    fireEvent.click(screen.getByRole('button', { name: 'Card' }));

    fireEvent.click(screen.getByTitle('Randomize gradient'));
    expect(screen.getByTestId('gradient-canvas').style.background).toBeTruthy();
  });
});
