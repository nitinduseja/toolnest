import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SubnetCalculatorTool } from './index';

describe('SubnetCalculator Component', () => {
  it('renders default 192.168.1.1/24 details and preset controls', () => {
    render(<SubnetCalculatorTool />);
    expect(screen.getByText('Subnet & CIDR IP Calculator')).toBeInTheDocument();
    expect(screen.getByText('/24')).toBeInTheDocument();
    expect(screen.getByText('192.168.1.0/24')).toBeInTheDocument();
  });

  it('applies CIDR preset and switches between details and VLSM planner tabs', () => {
    render(<SubnetCalculatorTool />);
    fireEvent.click(screen.getByText('10.0.0.0/16 (Corporate)'));
    expect(screen.getByText('/16')).toBeInTheDocument();
    expect(screen.getByText('10.0.0.0/16')).toBeInTheDocument();

    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
    const copyButtons = screen.getAllByTitle('Copy value');
    fireEvent.click(copyButtons[0]);
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    fireEvent.click(screen.getByText('VLSM Subnet Planner'));
    expect(screen.getByText('ADD SUBNET PARTITION (VLSM)')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();

    const nameInput = screen.getByPlaceholderText('Subnet Name (e.g. Sales)');
    const hostsInput = screen.getByPlaceholderText('Needed Hosts');
    fireEvent.change(nameInput, { target: { value: 'Sales' } });
    fireEvent.change(hostsInput, { target: { value: '14' } });
    fireEvent.click(screen.getByRole('button', { name: /^Add$/i }));

    expect(screen.getByText('Sales')).toBeInTheDocument();
    const rows = screen.getAllByRole('row');
    expect(rows.length).toBeGreaterThan(4);

    // Remove the first allocated subnet row
    const deleteButtons = rows
      .slice(1)
      .map((row) => row.querySelector('button'))
      .filter((b): b is HTMLButtonElement => Boolean(b));
    fireEvent.click(deleteButtons[0]);
    expect(screen.queryByText('Engineering')).not.toBeInTheDocument();
  });

  it('parses CIDR slash notation, prefix select dropdown, and CIDR slider changes', () => {
    const { container } = render(<SubnetCalculatorTool />);

    const ipInput = screen.getByPlaceholderText(/e\.g\. 192\.168\.1\.1/i);
    fireEvent.change(ipInput, { target: { value: '172.16.5.0/20' } });
    expect(screen.getByText('/20')).toBeInTheDocument();

    fireEvent.change(ipInput, { target: { value: '10.1.2.3' } });

    const prefixSelect = container.querySelector('select') as HTMLSelectElement;
    fireEvent.change(prefixSelect, { target: { value: '26' } });
    expect(screen.getByText('/26')).toBeInTheDocument();

    const cidrSlider = container.querySelector('input[type="range"]') as HTMLInputElement;
    fireEvent.change(cidrSlider, { target: { value: '28' } });
    expect(screen.getByText('/28')).toBeInTheDocument();
  });
});
