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

  it('adds, edits, removes schema fields, switches template, and downloads output', () => {
    const createObjectUrl = URL.createObjectURL;
    const revokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-data');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { container } = render(<MockDataGeneratorTool />);

    fireEvent.click(screen.getByRole('button', { name: /Add Field/i }));
    const fieldInputs = screen.getAllByPlaceholderText('Field name');
    const addedIndex = fieldInputs.length - 1;
    fireEvent.change(fieldInputs[addedIndex], { target: { value: 'custom_tag' } });

    const typeSelects = container.querySelectorAll('select');
    fireEvent.change(typeSelects[addedIndex], { target: { value: 'boolean' } });

    const removeButtons = screen.getAllByTitle('Remove Field');
    fireEvent.click(removeButtons[removeButtons.length - 1]);

    const templatesLabel = screen.getByText('Templates:');
    const templateButtons = templatesLabel.parentElement!.querySelectorAll('button');
    fireEvent.click(templateButtons[1]);

    fireEvent.click(screen.getByRole('button', { name: /Download/i }));
    expect(clickSpy).toHaveBeenCalled();

    URL.createObjectURL = createObjectUrl;
    URL.revokeObjectURL = revokeObjectUrl;
  });
});
