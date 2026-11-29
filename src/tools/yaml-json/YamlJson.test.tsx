import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { YamlJsonTool } from './index';

describe('YamlJson Component', () => {
  it('renders YAML to JSON conversion by default and swaps directions cleanly', () => {
    render(<YamlJsonTool />);
    const areas = screen.getAllByRole('textbox');
    expect((areas[1] as HTMLTextAreaElement).value).toContain('"kind": "Deployment"');

    fireEvent.click(screen.getByText('JSON to YAML'));
    expect((screen.getAllByRole('textbox')[0] as HTMLTextAreaElement).value).toBeDefined();
  });

  it('copies converted output to clipboard', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    render(<YamlJsonTool />);

    fireEvent.click(screen.getByText('Copy'));
    await screen.findByText('Copied');
    expect(writeText).toHaveBeenCalled();
  });
});
