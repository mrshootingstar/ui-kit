import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { MediaGrid, orderSelection, type MediaGridProps } from './MediaGrid';

const thumb = (alt: string) => <img alt={alt} src="data:," />;

function Library(props: Partial<MediaGridProps>) {
  return (
    <MediaGrid label="Library" {...props}>
      <MediaGrid.Item id="beach" label="beach.jpg" thumb={thumb('Beach')} name="beach.jpg" detail="2.1 MB" />
      <MediaGrid.Item id="clip" label="clip.mp4" thumb={thumb('Clip poster')} name="clip.mp4" detail="Video, 14 MB" kind="video" />
      <MediaGrid.Item id="huge" label="huge.mov" thumb={thumb('Huge poster')} name="huge.mov" detail="Video, 2 GB" kind="video" disabledReason="Too large to post" />
    </MediaGrid>
  );
}

function Chooser({ onChange = () => {}, showOrder = true }: { onChange?: (keys: string[]) => void; showOrder?: boolean }) {
  const [keys, setKeys] = useState<string[]>([]);
  return (
    <Library
      selectionMode="multiple"
      selectedKeys={keys}
      showOrder={showOrder}
      disabledKeys={['huge']}
      onSelectionChange={(next) => {
        onChange(next);
        setKeys(next);
      }}
    />
  );
}

describe('MediaGrid', () => {
  it('is a grid of rows named by the grid label, with captions and a video mark', () => {
    const { container } = render(<Library className="extra" />);
    const grid = screen.getByRole('grid', { name: 'Library' });
    expect(grid).toHaveClass('kit-media-grid', 'extra');
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getByText('2.1 MB')).toHaveClass('kit-media-grid__detail');
    expect(container.querySelectorAll('.kit-media-grid__video')).toHaveLength(2);
    expect(container.querySelector('.kit-media-grid__check')).toBeNull();
  });

  it('opens an item on a press', async () => {
    const onAction = vi.fn();
    render(<Library onAction={onAction} />);
    await userEvent.click(screen.getByAltText('Beach'));
    expect(onAction).toHaveBeenCalledWith('beach');
  });

  it('chooses with the check boxes and numbers the items in choosing order', async () => {
    const onChange = vi.fn();
    const { container } = render(<Chooser onChange={onChange} />);
    const [beach, clip] = screen.getAllByRole('checkbox');
    await userEvent.click(clip!);
    await userEvent.click(beach!);
    expect(onChange).toHaveBeenLastCalledWith(['clip', 'beach']);
    const rows = screen.getAllByRole('row');
    expect(rows[0]).toHaveAttribute('aria-selected', 'true');
    expect(within(rows[0]!).getByText('2')).toHaveClass('kit-media-grid__order');
    expect(within(rows[1]!).getByText('1')).toHaveClass('kit-media-grid__order');
    await userEvent.click(clip!);
    expect(onChange).toHaveBeenLastCalledWith(['beach']);
    expect(container.querySelector('.kit-media-grid__order')).toHaveTextContent('1');
  });

  it('draws a check instead of the number without showOrder', async () => {
    const { container } = render(<Chooser showOrder={false} />);
    await userEvent.click(screen.getAllByRole('checkbox')[0]!);
    expect(container.querySelector('.kit-media-grid__order')).toBeNull();
    expect(container.querySelector('.kit-media-grid__mark')).not.toBeNull();
  });

  it('keeps a disabled item focusable but never chosen, and shows its reason', async () => {
    const onChange = vi.fn();
    render(<Chooser onChange={onChange} />);
    expect(screen.getByText('Too large to post')).toHaveClass('kit-media-grid__reason');
    expect(screen.queryByText('Video, 2 GB')).toBeNull();
    expect(screen.getAllByRole('row')[2]).toHaveAttribute('data-unavailable', 'true');
    expect(screen.getAllByRole('row')[0]).not.toHaveAttribute('data-unavailable');
    const box = screen.getAllByRole('checkbox')[2]!;
    expect(box).toBeDisabled();
    await userEvent.click(box);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('moves between items with the arrow keys', async () => {
    render(<Library onAction={() => {}} />);
    await userEvent.tab();
    const rows = screen.getAllByRole('row');
    expect(rows[0]).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(rows[1]).toHaveFocus();
  });

  it('keeps choosing order: kept keys stay, new ones follow, select all adds the rest in reading order', () => {
    expect(orderSelection(['b', 'a'], new Set(['a', 'b', 'c']), ['a', 'b', 'c'])).toEqual(['b', 'a', 'c']);
    expect(orderSelection(['b', 'a'], new Set(['a']), ['a', 'b', 'c'])).toEqual(['a']);
    expect(orderSelection(['c'], 'all', ['a', 'b', 'c'])).toEqual(['c', 'a', 'b']);
  });

  it('draws a status chip on the picture, read with the item, and keeps the detail line', () => {
    render(
      <MediaGrid label="Library">
        <MediaGrid.Item id="beach" label="beach.jpg" thumb={thumb('Beach')} name="beach.jpg" detail="2.1 MB" status="In this post" />
      </MediaGrid>,
    );
    const row = screen.getByRole('row');
    expect(within(row).getByText('In this post')).toHaveClass('kit-media-grid__status');
    expect(within(row).getByText('In this post').closest('.kit-media-grid__thumb')).not.toBeNull();
    expect(within(row).getByText('2.1 MB')).toBeInTheDocument();
  });

  it('pads the check box out to its target size, keeping the drawn box at check-size', () => {
    const css = readFileSync(join(import.meta.dirname, 'MediaGrid.css'), 'utf8');
    const check = /\.kit-media-grid__check \{([^}]*)\}/.exec(css)![1]!;
    expect(check).toMatch(/inline-size: max\(var\(--kit-comp-media-grid-check-target-size, var\(--kit-sys-target-min\)\), var\(--kit-sys-target-floor\)/);
    expect(check).toMatch(/block-size: max\(var\(--kit-comp-media-grid-check-target-size, var\(--kit-sys-target-min\)\), var\(--kit-sys-target-floor\)/);
    expect(check).toMatch(/padding: var\(--kit-comp-media-grid-check-inset\)/);
    const tokens = readFileSync(join(import.meta.dirname, '../../tokens/tokens.css'), 'utf8');
    expect(tokens).toMatch(/--kit-comp-media-grid-check-target-size: 3rem;/);
    expect(tokens).toMatch(/--kit-comp-media-grid-check-size: 1\.5rem;/);
  });
});
