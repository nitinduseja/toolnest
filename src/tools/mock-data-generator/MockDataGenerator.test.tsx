import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MockDataGeneratorTool } from './index';

describe('MockDataGeneratorTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default JSON dataset with 10 records and switches row count and format', () => {
    render(<MockDataGeneratorTool />);

    expect(screen.getByText('Generated JSON (10 records)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '25' }));
    expect(screen.getByText('Generated JSON (25 records)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'CSV' }));
    expect(screen.getByText('Generated CSV (25 records)')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Generated CSV (10 records)')).toBeInTheDocument();
  });

  it('regenerates records and copies output to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<MockDataGeneratorTool />);

    fireEvent.click(screen.getByRole('button', { name: /Regenerate Dataset/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));

    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
