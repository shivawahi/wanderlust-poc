import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { packages } from '../../data/packages';
import { PackageCard } from './PackageCard';

const bali = packages[0];

describe('PackageCard', () => {
  it('shows title, nights and formatted price', () => {
    render(<PackageCard pkg={bali} />);
    expect(screen.getByRole('heading', { name: 'Bali Beach Escape' })).toBeInTheDocument();
    expect(screen.getByText(/7 nights · from \$1,299 pp/)).toBeInTheDocument();
    expect(screen.getByText('beach')).toBeInTheDocument();
  });

  it('calls onSelect with the package id', async () => {
    const onSelect = vi.fn();
    render(<PackageCard pkg={bali} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('button', { name: /book this package/i }));
    expect(onSelect).toHaveBeenCalledWith('bali-beach-escape');
  });

  it('hides the button when no onSelect is given', () => {
    render(<PackageCard pkg={bali} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});