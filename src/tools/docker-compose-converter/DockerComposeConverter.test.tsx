import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DockerComposeConverterTool } from './index';

describe('DockerComposeConverterTool Component', () => {
  beforeEach(() => {
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  it('renders the header, preset bar, and initial converted yaml', () => {
    render(<DockerComposeConverterTool />);

    expect(screen.getByText('Docker Run to Compose Converter')).toBeInTheDocument();
    expect(screen.getByText('Popular Docker Run Presets')).toBeInTheDocument();
    expect(screen.getByText('PostgreSQL Database')).toBeInTheDocument();
  });

  it('updates compose YAML when selecting a preset', () => {
    render(<DockerComposeConverterTool />);

    const postgresPreset = screen.getByText('PostgreSQL Database');
    fireEvent.click(postgresPreset);

    // Verify postgres image is in the parsed pills and yaml
    expect(screen.getByText('postgres:16-alpine')).toBeInTheDocument();
  });

  it('copies generated YAML when copy button is clicked', async () => {
    render(<DockerComposeConverterTool />);

    const copyBtn = screen.getByRole('button', { name: /copy yaml/i });
    fireEvent.click(copyBtn);

    await screen.findByText('Copied!');
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
  });

  it('downloads YAML, edits command manually, and clears command', () => {
    const createUrl = URL.createObjectURL;
    const revokeUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:docker-mock');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<DockerComposeConverterTool />);
    fireEvent.click(screen.getByRole('button', { name: /download yaml/i }));
    expect(clickSpy).toHaveBeenCalled();

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'docker run -p 8080:80' } });
    expect(screen.getByText(/No Docker image specified/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Clear command'));
    expect((textarea as HTMLTextAreaElement).value).toBe('');

    URL.createObjectURL = createUrl;
    URL.revokeObjectURL = revokeUrl;
    clickSpy.mockRestore();
  });
});
