import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LargeTopAppBar } from './LargeTopAppBar';

const box = (top: number, height: number) => ({ top, bottom: top + height, height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

/** Lays the bar row out 64px tall at the top of the window and the band below it, `scrolled` pixels up. */
function layOut(scrolled: number) {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains('kit-large-top-app-bar__bar')) return box(0, 64);
    if (this.classList.contains('kit-large-top-app-bar__band')) return box(64 - Math.min(scrolled, 88), 88);
    return box(0, 0);
  });
}

async function scrollBy(scrolled: number) {
  layOut(scrolled);
  fireEvent.scroll(document);
  await act(() => new Promise((done) => requestAnimationFrame(() => done(undefined))));
}

afterEach(() => vi.restoreAllMocks());

describe('LargeTopAppBar', () => {
  it('is a banner whose large title is the heading, with the row title hidden from assistive technology', () => {
    render(<LargeTopAppBar title="Library" className="extra" />);
    expect(screen.getByRole('banner')).toHaveClass('kit-large-top-app-bar', 'extra');
    const headings = screen.getAllByRole('heading');
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveAccessibleName('Library');
    expect(headings[0]).toHaveClass('kit-large-top-app-bar__title');
    expect(document.querySelector('.kit-large-top-app-bar__compact-title')).toHaveAttribute('aria-hidden', 'true');
  });

  it('places the navigation action before the actions in the bar row, then the band', () => {
    render(
      <LargeTopAppBar
        title="Settings"
        headingLevel={2}
        leading={<button type="button">Back</button>}
        actions={<button type="button">Search</button>}
      />,
    );
    const [back, search] = screen.getAllByRole('button');
    const heading = screen.getByRole('heading', { level: 2 });
    expect(back!.compareDocumentPosition(search!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(search!.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('collapses once the band has scrolled fully under the bar row, and opens again', async () => {
    layOut(0);
    render(<LargeTopAppBar title="Library" />);
    const bar = screen.getByRole('banner');
    expect(bar).not.toHaveAttribute('data-collapsed');
    expect(bar.style.getPropertyValue('--_kit-large-top-app-bar-band')).toBe('88px');
    await scrollBy(40);
    expect(bar).not.toHaveAttribute('data-collapsed');
    await scrollBy(120);
    expect(bar).toHaveAttribute('data-collapsed');
    await scrollBy(0);
    expect(bar).not.toHaveAttribute('data-collapsed');
  });

  it('stops listening to scrolling when unmounted', () => {
    const remove = vi.spyOn(document, 'removeEventListener');
    const { unmount } = render(<LargeTopAppBar title="Library" />);
    unmount();
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function), { capture: true });
  });
});
