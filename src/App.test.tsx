import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('preselects the package chosen on a card in the booking form', async () => {
    render(<App today="2026-06-01" />);
    const card = screen.getByRole('article', { name: 'Kyoto Culture Trail' });
    await userEvent.click(card.querySelector('button') as HTMLButtonElement);
    expect(screen.getByLabelText('Package')).toHaveValue('kyoto-culture-trail');
  });
});
