import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('renders ThemeProvider, RouterProvider, and home workspace at root route', () => {
    render(<App />);

    expect(screen.getByText('LOCAL ENGINE ACTIVE')).toBeInTheDocument();
  });
});
