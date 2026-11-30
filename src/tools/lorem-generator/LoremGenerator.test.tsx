import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LoremGeneratorTool } from './index';

describe('LoremGeneratorTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders generated placeholder paragraphs starting with Lorem ipsum', () => {
    render(<LoremGeneratorTool />);

    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea.value.toLowerCase()).toContain('lorem ipsum');
    expect(screen.getByText('3 paragraphs')).toBeInTheDocument();
  });

  it('switches units, wraps output in HTML tags, and updates quantity', () => {
    render(<LoremGeneratorTool />);

    const htmlToggle = screen.getByRole('checkbox', { name: /Wrap in HTML tags/i });
    fireEvent.click(htmlToggle);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
    expect(textarea.value).toContain('<p>');

    fireEvent.click(screen.getByRole('button', { name: 'List Items' }));
    expect(textarea.value).toContain('<ul>');

    fireEvent.click(htmlToggle);
    expect(textarea.value.split('\n')).toHaveLength(3);

    fireEvent.change(screen.getByLabelText('Quantity:'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /Regenerate/i }));
    expect(textarea.value.split('\n')).toHaveLength(2);
  });

  it('copies generated text cleanly', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<LoremGeneratorTool />);

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
