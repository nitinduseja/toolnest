import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';
import { LIGHT_THEME_COLOR, DARK_THEME_COLOR, ThemeProvider } from './ThemeProvider';

describe('ThemeToggle Component', () => {
  it('renders theme button and opens menu on click', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme/i });
    expect(button).toBeInTheDocument();

    fireEvent.click(button);
    expect(screen.getByRole('menuitem', { name: /light/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /dark/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /system/i })).toBeInTheDocument();
  });

  it('selects light theme when clicking light mode option', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme/i });
    fireEvent.click(button);

    const lightOption = screen.getByRole('menuitem', { name: /light/i });
    fireEvent.click(lightOption);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      LIGHT_THEME_COLOR
    );
    expect(document.documentElement.style.colorScheme).toBe('light');
  });

  it('selects dark theme and updates accessibility label', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme/i });
    fireEvent.click(button);

    const darkOption = screen.getByRole('menuitem', { name: /dark/i });
    fireEvent.click(darkOption);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.querySelector('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      DARK_THEME_COLOR
    );
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(screen.getByRole('button', { name: /current theme: dark/i })).toBeInTheDocument();
  });

  it('selects system theme and displays system monitor icon', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme/i });
    fireEvent.click(button);

    const systemOption = screen.getByRole('menuitem', { name: /system/i });
    fireEvent.click(systemOption);

    expect(screen.getByRole('button', { name: /current theme: system/i })).toBeInTheDocument();
  });

  it('closes theme menu when Escape key is pressed', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme/i });
    fireEvent.click(button);
    expect(screen.getByRole('menu', { name: /theme options/i })).toBeInTheDocument();

    fireEvent.keyDown(screen.getByRole('menu', { name: /theme options/i }), { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: /theme options/i })).not.toBeInTheDocument();
  });

  it('supports keyboard opening, arrow/Home/End/Tab navigation, and outside click closing', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /toggle theme/i });
    fireEvent.keyDown(button, { key: 'ArrowDown' });
    const menu = screen.getByRole('menu', { name: /theme options/i });
    expect(menu).toBeInTheDocument();

    const items = screen.getAllByRole('menuitem');
    fireEvent.keyDown(menu, { key: 'Home' });
    expect(items[0]).toHaveFocus();

    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(items[1]).toHaveFocus();

    fireEvent.keyDown(menu, { key: 'ArrowUp' });
    expect(items[0]).toHaveFocus();

    fireEvent.keyDown(menu, { key: 'End' });
    expect(items[2]).toHaveFocus();

    fireEvent.keyDown(menu, { key: 'Tab' });
    expect(screen.queryByRole('menu', { name: /theme options/i })).not.toBeInTheDocument();

    // Open with Enter and close on outside mousedown
    fireEvent.keyDown(button, { key: 'Enter' });
    expect(screen.getByRole('menu', { name: /theme options/i })).toBeInTheDocument();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu', { name: /theme options/i })).not.toBeInTheDocument();

    // Toggle close via trigger click
    fireEvent.click(button);
    expect(screen.getByRole('menu', { name: /theme options/i })).toBeInTheDocument();
    fireEvent.click(button);
    expect(screen.queryByRole('menu', { name: /theme options/i })).not.toBeInTheDocument();
  });
});
