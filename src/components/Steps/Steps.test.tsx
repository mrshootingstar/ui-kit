import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Steps } from './Steps';

const items = [
  { id: 'a', label: 'After 1 hour', state: 'done' as const },
  { id: 'b', label: 'After 7 days', state: 'current' as const, detail: 'Wed 9 Dec' },
  { id: 'c', label: 'After 30 days', state: 'upcoming' as const },
];

describe('Steps', () => {
  it('is an ordered list naming each state in words', () => {
    render(<Steps label="Reminders" items={items} />);
    const list = screen.getByRole('list', { name: 'Reminders' });
    expect(list.tagName).toBe('OL');
    const rows = within(list).getAllByRole('listitem');
    expect(rows.map((row) => row.textContent)).toEqual(['After 1 hour, done', 'After 7 days, nextWed 9 Dec', 'After 30 days, later']);
    expect(rows.map((row) => row.getAttribute('data-state'))).toEqual(['done', 'current', 'upcoming']);
    expect(rows[1]).toHaveAttribute('aria-current', 'step');
    expect(rows[0]).not.toHaveAttribute('aria-current');
    expect(rows[0]!.querySelector('.kit-steps__mark')).not.toBeNull();
    expect(rows[2]!.querySelector('.kit-steps__mark')).toBeNull();
  });

  it('takes translated state words', () => {
    render(<Steps label="Rappels" items={items} stateLabels={{ done: 'fait', current: 'prochain', upcoming: 'plus tard' }} />);
    expect(screen.getByRole('list', { name: 'Rappels' })).toHaveTextContent('After 1 hour, fait');
  });
});
