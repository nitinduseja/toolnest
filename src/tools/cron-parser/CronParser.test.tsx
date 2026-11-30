import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CronParserTool } from './index';

describe('CronParserTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default cron expression, breakdown fields, and upcoming runs', () => {
    render(<CronParserTool />);

    expect(screen.getByPlaceholderText('* * * * *')).toHaveValue('0 9 * * 1-5');
    expect(screen.getByText(/Upcoming Scheduled Runs \(Next 5\)/i)).toBeInTheDocument();
    expect(screen.getByText('Minute')).toBeInTheDocument();
    expect(screen.getByText('Day (Week)')).toBeInTheDocument();
  });

  it('applies macro pills and resets expression to wildcard', () => {
    render(<CronParserTool />);

    fireEvent.click(screen.getByRole('button', { name: '@hourly' }));
    expect(screen.getByPlaceholderText('* * * * *')).toHaveValue('0 * * * *');

    fireEvent.click(screen.getByTitle('Reset expression'));
    expect(screen.getByPlaceholderText('* * * * *')).toHaveValue('* * * * *');
  });

  it('displays field tip when clicking a cron segment and validates errors', () => {
    render(<CronParserTool />);

    fireEvent.click(screen.getByRole('button', { name: /Minute 0/i }));
    expect(screen.getByText(/Minute:/i)).toBeInTheDocument();

    const input = screen.getByPlaceholderText('* * * * *');
    fireEvent.change(input, { target: { value: 'invalid cron' } });
    expect(screen.queryByText(/Upcoming Scheduled Runs/i)).not.toBeInTheDocument();
  });

  it('copies the cron expression to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<CronParserTool />);

    const copyButtons = screen.getAllByRole('button', { name: 'Copy' });
    fireEvent.click(copyButtons[0]);
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalledWith('0 9 * * 1-5');
  });
});
