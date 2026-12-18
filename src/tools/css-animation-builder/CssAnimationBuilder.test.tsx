import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CssAnimationBuilderTool } from './index';

describe('CssAnimationBuilder Component', () => {
  it('renders presets, configuration controls, and generated CSS output', () => {
    render(<CssAnimationBuilderTool />);
    expect(screen.getByText('CSS Keyframes & Animation Builder')).toBeInTheDocument();
    expect(screen.getByText('Gentle Bounce')).toBeInTheDocument();
    expect(screen.getByText(/Keyframe Steps/)).toBeInTheDocument();
    expect(screen.getByText(/@keyframes gentle-bounce/)).toBeInTheDocument();
  });

  it('switches presets and updates keyframes and CSS output', () => {
    render(<CssAnimationBuilderTool />);
    fireEvent.click(screen.getByText('Wobble Shake'));
    expect(screen.getByText(/@keyframes wobble-shake/)).toBeInTheDocument();
  });

  it('toggles code export between Pure CSS and Tailwind CSS and triggers copy', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<CssAnimationBuilderTool />);

    fireEvent.click(screen.getByText('Tailwind CSS'));
    expect(screen.getByText(/tailwind\.config\.js/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Copy Code'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });

  it('adds a new keyframe step and controls animation playback', () => {
    render(<CssAnimationBuilderTool />);
    fireEvent.click(screen.getByText('Add Step'));
    expect(screen.getByText('Keyframe Steps (4)')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Pause'));
    expect(screen.getByText('Play')).toBeInTheDocument();
  });

  it('selects keyframe steps, updates KeyframeTimeline sliders, and deletes added steps', () => {
    const { container } = render(<CssAnimationBuilderTool />);

    fireEvent.click(screen.getByText('Add Step'));
    expect(screen.getByText('Keyframe Steps (4)')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: '50%' })[0]);
    expect(screen.getByText('Editing Keyframe: 50%')).toBeInTheDocument();

    // Update KeyframeTimeline sliders (first 6 range inputs are inside KeyframeTimeline? Let's locate within Editing Keyframe card)
    const timelineCard = screen.getByText('Editing Keyframe: 50%').closest('.space-y-3')!;
    const sliders = timelineCard.querySelectorAll('input[type="range"]');
    expect(sliders.length).toBe(6);

    fireEvent.change(sliders[0], { target: { value: '60' } });
    fireEvent.change(sliders[1], { target: { value: '25' } });
    fireEvent.change(sliders[2], { target: { value: '-15' } });
    fireEvent.change(sliders[3], { target: { value: '1.25' } });
    fireEvent.change(sliders[4], { target: { value: '45' } });
    fireEvent.change(sliders[5], { target: { value: '0.8' } });

    expect(screen.getByText('Editing Keyframe: 60%')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Delete Step/i }));
    expect(screen.getByText('Keyframe Steps (3)')).toBeInTheDocument();
    expect(container).toBeInTheDocument();
  });
});
