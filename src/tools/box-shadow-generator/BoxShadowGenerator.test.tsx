import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BoxShadowGeneratorTool } from './index';

describe('BoxShadowGeneratorTool', () => {
  it('renders initial elevation and preview card', () => {
    render(<BoxShadowGeneratorTool />);
    expect(screen.getByText('CSS Box Shadow & Glow Generator')).toBeInTheDocument();
    expect(screen.getByTestId('shadow-preview-box')).toBeInTheDocument();
    expect(screen.getByText(/Shadow Layers \(2\)/i)).toBeInTheDocument();
  });

  it('updates shadow when preset is selected', () => {
    render(<BoxShadowGeneratorTool />);

    const neonBtn = screen.getByRole('button', { name: /Neon Cyberpunk/i });
    fireEvent.click(neonBtn);

    const preview = screen.getByTestId('shadow-preview-box');
    expect(preview.style.boxShadow).toContain('rgba(0, 229, 255');
  });

  it('allows adding and removing shadow layers', () => {
    render(<BoxShadowGeneratorTool />);

    const addBtn = screen.getByRole('button', { name: /Add Layer/i });
    fireEvent.click(addBtn);

    expect(screen.getByText(/Shadow Layers \(3\)/i)).toBeInTheDocument();
  });

  it('switches export format between CSS and Tailwind', () => {
    render(<BoxShadowGeneratorTool />);

    const tailwindTab = screen.getByRole('button', { name: 'Tailwind' });
    fireEvent.click(tailwindTab);

    expect(screen.getByText(/shadow-\[/i)).toBeInTheDocument();

    const cssVarTab = screen.getByRole('button', { name: 'CSS Variables' });
    fireEvent.click(cssVarTab);

    expect(screen.getByText(/--custom-box-shadow:/i)).toBeInTheDocument();
  });

  it('edits ShadowLayerCard controls, toggles visibility and inset, and deletes a layer', () => {
    const { container } = render(<BoxShadowGeneratorTool />);

    fireEvent.click(screen.getAllByTitle('Disable layer')[0]);
    expect(screen.getByTitle('Enable layer')).toBeInTheDocument();

    const insetCheckboxes = screen.getAllByRole('checkbox', { name: /Inset/i });
    fireEvent.click(insetCheckboxes[0]);
    expect(screen.getByText('INSET')).toBeInTheDocument();

    const rangeInputs = container.querySelectorAll('input[type="range"]');
    fireEvent.change(rangeInputs[0], { target: { value: '12' } });
    fireEvent.change(rangeInputs[1], { target: { value: '24' } });
    fireEvent.change(rangeInputs[2], { target: { value: '36' } });
    fireEvent.change(rangeInputs[3], { target: { value: '8' } });
    fireEvent.change(rangeInputs[4], { target: { value: '75' } });

    const colorInputs = container.querySelectorAll('input[type="color"]');
    fireEvent.change(colorInputs[0], { target: { value: '#ff00aa' } });

    const hexInput = container.querySelector('input[type="text"]')!;
    fireEvent.change(hexInput, { target: { value: '#00ffaa' } });

    fireEvent.click(screen.getAllByTitle('Delete layer')[0]);
    expect(screen.getByText(/Shadow Layers \(1\)/i)).toBeInTheDocument();
  });

  it('switches stage background, preview box color, and border radius in ShadowPreviewStage', () => {
    render(<BoxShadowGeneratorTool />);

    fireEvent.click(screen.getAllByRole('button', { name: 'slate' })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: 'dark' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'gradient' }));
    fireEvent.click(screen.getByRole('button', { name: 'light' }));

    fireEvent.click(screen.getAllByRole('button', { name: 'slate' })[1]);
    fireEvent.click(screen.getAllByRole('button', { name: 'dark' })[1]);
    fireEvent.click(screen.getByRole('button', { name: 'primary' }));
    fireEvent.click(screen.getByRole('button', { name: 'white' }));

    const radiusLabel = screen.getByText('Radius:');
    const radiusSlider = radiusLabel.nextElementSibling as HTMLInputElement;
    fireEvent.change(radiusSlider, { target: { value: '28' } });
    expect(screen.getByText('28px')).toBeInTheDocument();
    expect(screen.getByTestId('shadow-preview-box').style.borderRadius).toBe('28px');
  });
});
