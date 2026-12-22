import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { BcryptGeneratorTool } from './index';
import * as bcryptLogic from './bcryptLogic';

describe('BcryptGeneratorTool', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders default tool title and Hasher view', () => {
    render(<BcryptGeneratorTool />);
    expect(screen.getByText('Bcrypt & Password Hash Studio')).toBeInTheDocument();
    expect(screen.getByText('Generate Bcrypt Hash')).toBeInTheDocument();
  });

  it('generates bcrypt hash on button click, toggles visibility, adjusts cost factor, and copies', async () => {
    const { container } = render(<BcryptGeneratorTool />);

    const pwInput = screen.getByLabelText('Plain Text Password') as HTMLInputElement;
    expect(pwInput.type).toBe('password');
    fireEvent.click(pwInput.nextElementSibling!);
    expect(pwInput.type).toBe('text');
    fireEvent.change(pwInput, { target: { value: 'CustomSecret99!' } });

    const range = container.querySelector('input[type="range"]') as HTMLInputElement;
    fireEvent.change(range, { target: { value: '4' } });
    expect(screen.getByText('Fast / Low Security')).toBeInTheDocument();

    const hashBtn = screen.getByRole('button', { name: /Generate Bcrypt Hash/i });
    fireEvent.click(hashBtn);

    await waitFor(() => {
      expect(screen.getByTestId('bcrypt-hash-output')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await screen.findByText('Copied');
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('switches to verifier tab and performs verification', async () => {
    render(<BcryptGeneratorTool />);

    const verifyTabBtn = screen.getByRole('button', { name: /Verify/i });
    fireEvent.click(verifyTabBtn);

    expect(screen.getByText('Candidate Plain Text Password')).toBeInTheDocument();

    const runVerifyBtn = screen.getByRole('button', {
      name: /Verify Password Against Hash/i,
    });
    fireEvent.click(runVerifyBtn);

    await waitFor(() => {
      expect(screen.getByTestId('verify-result-banner')).toBeInTheDocument();
    });
  });

  it('switches to benchmark tab and runs live CPU benchmark', async () => {
    const benchSpy = vi.spyOn(bcryptLogic, 'runCostBenchmark').mockResolvedValue([
      {
        rounds: 6,
        iterations: 64,
        durationMs: 4,
        securityLevel: 'Fast / Dev',
      },
      {
        rounds: 11,
        iterations: 2048,
        durationMs: 128,
        securityLevel: 'High Security',
      },
    ]);

    render(<BcryptGeneratorTool />);

    const benchTabBtn = screen.getByRole('button', { name: /Benchmark/i });
    fireEvent.click(benchTabBtn);

    expect(screen.getByText('Cost Factor Performance Benchmark')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Run Live Benchmark/i }));

    await waitFor(() => {
      expect(benchSpy).toHaveBeenCalledWith('BenchPassword2026!', [6, 8, 10, 11]);
      expect(screen.getByText('128 ms')).toBeInTheDocument();
    });
  });
});
