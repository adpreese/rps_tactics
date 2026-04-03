import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Header } from './Header';

describe('Header Component', () => {
  it('renders with default title', () => {
    render(<Header />);
    expect(screen.getByRole('heading', { name: /my react app/i })).toBeInTheDocument();
  });

  it('renders with custom title', () => {
    render(<Header title="Custom Title" />);
    expect(screen.getByRole('heading', { name: /custom title/i })).toBeInTheDocument();
  });
});
