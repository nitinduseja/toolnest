import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UrlEncoderTool } from './index';

describe('UrlEncoder Component', () => {
  it('encodes default URI component, swaps, and switches between Encode and Decode', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<UrlEncoderTool />);

    const areas = screen.getAllByRole('textbox');
    expect((areas[1] as HTMLTextAreaElement).value).toContain('%3A%2F%2F');

    fireEvent.click(screen.getByText('Full URI'));
    expect((screen.getAllByRole('textbox')[1] as HTMLTextAreaElement).value).toContain(
      'https://example.com/api?search=hello%20world'
    );

    fireEvent.click(screen.getByText('Copy'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();

    fireEvent.click(screen.getByTitle('Swap Input & Output'));
    expect(screen.getByText('Percent-Encoded URI (Input)')).toBeInTheDocument();

    const areasAfterSwap = screen.getAllByRole('textbox');
    fireEvent.change(areasAfterSwap[0], { target: { value: '%E0%A4%A' } });
    expect(screen.getByText(/malformed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Clear'));
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBe('');
  });
});
