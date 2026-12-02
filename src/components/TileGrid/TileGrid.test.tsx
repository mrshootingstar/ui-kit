import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TileGrid } from './TileGrid';

function Grid({ onPress = () => {} }: { onPress?: (id: string) => void }) {
  return (
    <TileGrid label="Items" className="extra">
      <TileGrid.Section id="a" title="Part A">
        <TileGrid.Tile id="1" label="1: done" icon={<span data-testid="icon" />} onPress={() => onPress('1')}>
          1
        </TileGrid.Tile>
        <TileGrid.Tile id="2" label="2: open" current onPress={() => onPress('2')}>
          2
        </TileGrid.Tile>
      </TileGrid.Section>
      <TileGrid.Section id="b" title="Part B">
        <TileGrid.Tile id="3" label="3: open, next" next strip={<span data-testid="strip" />} onPress={() => onPress('3')}>
          3
        </TileGrid.Tile>
      </TileGrid.Section>
    </TileGrid>
  );
}

describe('TileGrid', () => {
  it('renders a named grid with titled sections and merges the caller class', () => {
    render(<Grid />);
    const grid = screen.getByRole('grid', { name: 'Items' });
    expect(grid).toHaveClass('kit-tile-grid', 'extra');
    expect(grid).toHaveAttribute('data-layout', 'grid');
    expect(within(grid).getAllByRole('rowgroup')).toHaveLength(2);
    expect(within(grid).getByText('Part A')).toBeInTheDocument();
  });

  it('names each tile by its label and hides the icon and strip', () => {
    render(<Grid />);
    const tile = screen.getByRole('row', { name: '1: done' });
    expect(tile).toHaveClass('kit-tile-grid__tile');
    expect(tile).toHaveTextContent('1');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('strip').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('marks the current tile with aria-current and the hooks for current and next', () => {
    render(<Grid />);
    const current = screen.getByRole('row', { name: '2: open' });
    expect(current).toHaveAttribute('aria-current', 'true');
    expect(current).toHaveAttribute('data-current', 'true');
    const next = screen.getByRole('row', { name: '3: open, next' });
    expect(next).toHaveAttribute('data-next', 'true');
    expect(next).not.toHaveAttribute('aria-current');
  });

  it('moves with the arrow keys across a section boundary and opens with Enter', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(<Grid onPress={onPress} />);
    act(() => screen.getByRole('row', { name: '2: open' }).focus());
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('row', { name: '3: open, next' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('row', { name: '1: done' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledWith('1');
  });

  it('opens a tile on a press', async () => {
    const onPress = vi.fn();
    render(<Grid onPress={onPress} />);
    await userEvent.click(screen.getByRole('row', { name: '3: open, next' }));
    expect(onPress).toHaveBeenCalledWith('3');
  });

  it('renders link tiles', () => {
    render(
      <TileGrid label="Links">
        <TileGrid.Tile id="1" label="1: open" href="#item-1">
          1
        </TileGrid.Tile>
      </TileGrid>,
    );
    expect(screen.getByRole('row', { name: '1: open' })).toHaveAttribute('data-href', '#item-1');
  });
});
