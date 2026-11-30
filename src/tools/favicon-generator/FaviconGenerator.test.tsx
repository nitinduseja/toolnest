import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { FaviconGeneratorTool } from './index';

vi.mock('./faviconLogic', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./faviconLogic')>();
  return {
    ...actual,
    createSampleLogoFile: vi
      .fn()
      .mockResolvedValue(new File(['mock'], 'toolnest-logo.png', { type: 'image/png' })),
  };
});

describe('FaviconGeneratorTool', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    if (!URL.createObjectURL) {
      Object.defineProperty(URL, 'createObjectURL', {
        writable: true,
        value: vi.fn(() => 'blob:mock-logo'),
      });
    } else {
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-logo');
    }
    if (!URL.revokeObjectURL) {
      Object.defineProperty(URL, 'revokeObjectURL', {
        writable: true,
        value: vi.fn(),
      });
    } else {
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders generator header, action buttons, and HTML head snippet', async () => {
    render(<FaviconGeneratorTool />);
    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByText('Favicon & App Icon Generator')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sample Logo/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Upload Logo \/ Icon/i })).toBeInTheDocument();
    expect(screen.getByText(/<HEAD> TAGS/i)).toBeInTheDocument();
  });

  it('copies the generated HTML link tags to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<FaviconGeneratorTool />);
    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole('button', { name: /Copy HTML/i }));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
