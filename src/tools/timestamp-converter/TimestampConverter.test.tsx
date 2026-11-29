import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TimestampConverterTool } from './index';

describe('TimestampConverter Component', () => {
  it('renders live Unix epoch, switches unit modes, and shows error for bad input', () => {
    render(<TimestampConverterTool />);
    expect(screen.getByText('Current Unix Epoch')).toBeInTheDocument();
    expect(screen.getByText('Seconds (10 digits)')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Milliseconds (13 digits)'));
    const input = screen.getByPlaceholderText('e.g. 1700000000');
    fireEvent.change(input, { target: { value: 'invalid-epoch' } });
    expect(screen.getByText(/valid numeric/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Reset to Current Time'));
    expect(screen.queryByText(/valid numeric/i)).not.toBeInTheDocument();
  });
});
