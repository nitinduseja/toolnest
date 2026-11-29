import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UuidGeneratorTool } from './index';

describe('UuidGenerator Component', () => {
  it('renders ID type tabs and switches to NanoID and ULID', () => {
    render(<UuidGeneratorTool />);
    expect(screen.getByText('UUID v4')).toBeInTheDocument();
    expect(screen.getByText('UUID v7')).toBeInTheDocument();

    fireEvent.click(screen.getByText('NanoID'));
    expect(screen.getByText('Length:')).toBeInTheDocument();

    fireEvent.click(screen.getByText('ULID'));
    expect(screen.getByText('Regenerate')).toBeInTheDocument();
  });

  it('copies generated batch to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<UuidGeneratorTool />);

    fireEvent.click(screen.getByText('Copy All'));
    await screen.findByText('Copied All');
    expect(writeText).toHaveBeenCalled();
  });
});
