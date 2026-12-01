import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/features/theme/ThemeProvider';
import { ALL_TOOLS } from '@/registry/tool-registry';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('renders hero workspace badge, tool count, headline, and pillars', () => {
    render(
      <MemoryRouter>
        <ThemeProvider>
          <HomePage />
        </ThemeProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('LOCAL ENGINE ACTIVE')).toBeInTheDocument();
    expect(screen.getByText(`${ALL_TOOLS.length} UTILITIES READY`)).toBeInTheDocument();
    expect(screen.getByText(/Useful tools\. One workspace\./i)).toBeInTheDocument();
    expect(screen.getByText('Offline Ready PWA')).toBeInTheDocument();
  });
});
