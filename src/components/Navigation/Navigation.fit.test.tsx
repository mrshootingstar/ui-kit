import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { WordMeasure } from '../../ports';
import { NavigationBar, NavigationRail, type Destination } from './Navigation';

const words = vi.hoisted(() => ({
  report: undefined as ((measure: WordMeasure) => void) | undefined,
  stop: () => {},
  watched: [] as Array<{ container: Element; labels: string }>,
}));

vi.mock('../../adapters', async (actual) => ({
  ...(await actual<typeof import('../../adapters')>()),
  browserWordMeasure: {
    watchWords: (container: Element, labels: string, onChange: (measure: WordMeasure) => void) => {
      words.watched.push({ container, labels });
      words.report = onChange;
      return words.stop;
    },
  },
}));

const items: Destination[] = [
  { id: 'calendar', label: 'Calendar', icon: <svg />, href: '#calendar' },
  { id: 'profile', label: 'Profile', icon: <svg />, href: '#profile' },
];

const measure = (measured: WordMeasure) => act(() => words.report?.(measured));
const fit = () => screen.getByRole('navigation').style.getPropertyValue('--_kit-navigation-label-fit');

describe('NavigationBar label fit', () => {
  it('watches its labels and leaves them at full size until a word does not fit', () => {
    words.watched = [];
    render(<NavigationBar label="Main" items={items} current="calendar" />);
    expect(words.watched).toEqual([{ container: screen.getByRole('navigation'), labels: '.kit-navigation__label' }]);
    measure({ availableWidth: 80, wordWidths: [64, 50], rootFontSize: 16 });
    expect(fit()).toBe('');
  });

  it('shrinks every label so the widest word fits, but not below the 100% text size', () => {
    render(<NavigationBar label="Main" items={items} current="calendar" />);
    measure({ availableWidth: 80, wordWidths: [128, 100], rootFontSize: 32 });
    expect(fit()).toBe('0.625');
    // Measured again at that scale, the same words give the same scale.
    measure({ availableWidth: 80, wordWidths: [80, 62.5], rootFontSize: 32 });
    expect(fit()).toBe('0.625');
    measure({ availableWidth: 40, wordWidths: [80, 62.5], rootFontSize: 32 });
    expect(fit()).toBe('0.5');
  });

  it('hides every label together when a word does not fit even at the 100% text size, and shows them again when it does', () => {
    render(<NavigationBar label="Main" items={items} current="calendar" />);
    const nav = screen.getByRole('navigation');
    measure({ availableWidth: 40, wordWidths: [52, 44], rootFontSize: 16 });
    expect(nav).toHaveAttribute('data-labels', 'hidden');
    expect(fit()).toBe('');
    expect(screen.getByRole('link', { name: 'Calendar' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Profile' })).toBeInTheDocument();
    measure({ availableWidth: 60, wordWidths: [52, 44], rootFontSize: 16 });
    expect(nav).not.toHaveAttribute('data-labels');
  });

  it('keeps the shrunk scale while the labels are hidden, so the next measure reads the same widths', () => {
    render(<NavigationBar label="Main" items={items} current="calendar" />);
    measure({ availableWidth: 40, wordWidths: [208], rootFontSize: 32 });
    expect(fit()).toBe('0.5');
    expect(screen.getByRole('navigation')).toHaveAttribute('data-labels', 'hidden');
    measure({ availableWidth: 40, wordWidths: [104], rootFontSize: 32 });
    expect(fit()).toBe('0.5');
    expect(screen.getByRole('navigation')).toHaveAttribute('data-labels', 'hidden');
  });

  it('keeps the footer share alongside the fit', () => {
    render(<NavigationBar label="Main" items={items.slice(0, 1)} footer={items[1]} current="calendar" />);
    measure({ availableWidth: 80, wordWidths: [128], rootFontSize: 32 });
    const nav = screen.getByRole('navigation');
    expect(nav.style.getPropertyValue('--_kit-navigation-count')).toBe('1');
    expect(fit()).toBe('0.625');
  });
});

describe('NavigationRail label fit', () => {
  it('never measures: the rail grows with the text size', () => {
    words.watched = [];
    render(<NavigationRail label="Main" items={items} current="calendar" />);
    expect(words.watched).toEqual([]);
    expect(screen.getByRole('navigation')).not.toHaveAttribute('data-labels');
  });
});
