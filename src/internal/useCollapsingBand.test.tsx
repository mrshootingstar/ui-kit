import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BandPosition, ScrollPort } from '../ports';
import { useCollapsingBand } from './useCollapsingBand';

function fakeScroll() {
  let report: ((position: BandPosition) => void) | undefined;
  const stop = vi.fn();
  const port: ScrollPort = {
    watchBand: vi.fn((_bar, _band, onChange) => {
      report = onChange;
      return stop;
    }),
  };
  return { port, stop, scrollTo: (position: BandPosition) => act(() => report?.(position)) };
}

function Probe({ scroll }: { scroll: ScrollPort }) {
  const { barRef, bandRef, collapsed, bandSize } = useCollapsingBand<HTMLDivElement, HTMLDivElement>(scroll);
  return (
    <>
      <div ref={barRef} data-testid="bar" />
      <div ref={bandRef} data-testid="band" />
      <output>{`${collapsed ? 'collapsed' : 'open'} ${bandSize}`}</output>
    </>
  );
}

describe('useCollapsingBand', () => {
  it('watches the bar row and the band and starts open and unmeasured', () => {
    const { port } = fakeScroll();
    render(<Probe scroll={port} />);
    expect(port.watchBand).toHaveBeenCalledWith(screen.getByTestId('bar'), screen.getByTestId('band'), expect.any(Function));
    expect(screen.getByRole('status')).toHaveTextContent('open 0');
  });

  it('follows the reported band position', () => {
    const { port, scrollTo } = fakeScroll();
    render(<Probe scroll={port} />);
    scrollTo({ collapsed: false, bandSize: 88 });
    expect(screen.getByRole('status')).toHaveTextContent('open 88');
    scrollTo({ collapsed: true, bandSize: 88 });
    expect(screen.getByRole('status')).toHaveTextContent('collapsed 88');
  });

  it('stops watching when unmounted', () => {
    const { port, stop } = fakeScroll();
    const { unmount } = render(<Probe scroll={port} />);
    unmount();
    expect(stop).toHaveBeenCalledTimes(1);
  });
});
