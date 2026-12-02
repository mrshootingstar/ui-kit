import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { iconPath, iconViewBox, type IconName } from '../../icons';
import { StateHooks } from '../../stories/StateHooks';
import { Icon } from '../Icon';
import { TileGrid, type TileGridProps } from './TileGrid';

const docs = `
A navigable progress overview: many small square tiles (100–200 is fine), each a short mono number centred with a state icon at its top end, optionally grouped into titled sections. Built on React Aria \`GridList\` with \`layout="grid"\` and \`GridListSection\`: arrow keys move through every tile in one order, from one section into the next (Left and Right step through the order, Up and Down move to the tile above or below, also across sections); Home and End jump to the ends; typing jumps to a tile by its name. Enter or a press opens a tile. The grid fills its container with as many columns as fit and grows with the page; put it in a scrolling pane when it is long.

**Props:** \`TileGrid\`: \`label\` (names the grid), \`className\`. \`TileGrid.Tile\`: \`id\`, \`label\` (the accessible name, with the state), children (the visible number), \`icon\`, \`current\`, \`next\`, \`onPress\`, \`href\`, \`strip\`, \`className\`. \`TileGrid.Section\`: \`id\`, \`title\` (the title row, which also names the group), \`className\`.

**Names:** a tile's accessible name is its \`label\`, which must contain its visible text, best at the start ("41: done", or "Item 41: done"), so speech users can say what they see and axe's label-content-name-mismatch passes. Put the state, and "next" for the next tile, in the name: the icon is decorative.

**States:** the state icon is the caller's (open, done, needs fix, unsure, stale, blocked, …), so it carries the state by shape; a blocked tile is just another icon and name and still opens. \`current\` fills the tile (secondary container), draws a solid 2px outline, bolds the number and sets \`aria-current="true"\`. \`next\` draws a dashed 2px primary outline: dashed, not solid, so it differs from current by more than colour. Hover, pressed and focus paint state layers; focus adds the focus ring outside the tile.

**Strip:** \`strip\` lays a 4px decorative strip along the tile's bottom edge, such as a small meter; it is hidden from assistive technology, so the state must also be in the icon and the name.

**Size:** a tile is square and never smaller than \`--kit-comp-tile-grid-size\` (the target size, \`--kit-sys-target-min\`, 48px by default; a project's larger tap size makes tiles larger), the target tokens, or \`--kit-comp-tile-grid-text-size\` (3rem, so tiles grow with the text size at 200%).

**Classes:** \`kit-tile-grid\`, \`kit-tile-grid__section\`, \`kit-tile-grid__title\`, \`kit-tile-grid__tile\`, \`kit-tile-grid__icon\`, \`kit-tile-grid__label\`, \`kit-tile-grid__strip\`.

**State hooks:** tile \`[data-current]\`, \`[data-next]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`.

**Custom properties:** \`--kit-comp-tile-grid-size\`, \`--kit-comp-tile-grid-text-size\`, \`--kit-comp-tile-grid-gap\`, \`--kit-comp-tile-grid-section-gap\`, \`--kit-comp-tile-grid-title-gap\`, \`--kit-comp-tile-grid-container\`, \`--kit-comp-tile-grid-label\`, \`--kit-comp-tile-grid-icon\`, \`--kit-comp-tile-grid-icon-size\`, \`--kit-comp-tile-grid-shape\`, \`--kit-comp-tile-grid-outline-width\`, \`--kit-comp-tile-grid-current-container\`, \`--kit-comp-tile-grid-current-label\`, \`--kit-comp-tile-grid-current-outline\`, \`--kit-comp-tile-grid-current-weight\`, \`--kit-comp-tile-grid-next-outline\`, \`--kit-comp-tile-grid-next-outline-style\`, \`--kit-comp-tile-grid-strip-height\`, \`--kit-comp-tile-grid-label-*\` (type), \`--kit-comp-tile-grid-title\`, \`--kit-comp-tile-grid-title-*\` (type, with \`-width\`).
`;

type State = 'open' | 'done' | 'needs fix' | 'unsure' | 'stale' | 'blocked';

const glyphs: Record<State, IconName> = { open: 'circle', done: 'check', 'needs fix': 'error', unsure: 'help', stale: 'refresh', blocked: 'lock' };

function StateIcon({ state }: { state: State }) {
  const glyph = (
    <svg viewBox={iconViewBox} fill="currentColor" focusable="false" aria-hidden="true">
      <path d={iconPath(glyphs[state])} />
    </svg>
  );
  return <Icon glyph={glyph} />;
}

const cycle: State[] = ['done', 'done', 'done', 'needs fix', 'done', 'unsure', 'done', 'stale', 'open', 'blocked'];
const stateOf = (n: number): State => (n < 44 ? (cycle[n % cycle.length] ?? 'open') : 'open');
const CURRENT = 41;
const NEXT = 44;

/** A decorative strip: a share of the tile, in the tertiary colour. */
function Strip({ share }: { share: number }) {
  return <span style={{ inlineSize: `${share}%`, backgroundColor: 'var(--kit-sys-color-tertiary)' }} />;
}

const open = fn();

function Tile({ n, strip }: { n: number; strip?: ReactNode }) {
  const state = stateOf(n);
  const label = `${n}: ${state}${n === NEXT ? ', next' : ''}`;
  return (
    <TileGrid.Tile id={String(n)} label={label} icon={<StateIcon state={state} />} current={n === CURRENT} next={n === NEXT} onPress={() => open(String(n))} strip={strip}>
      {n}
    </TileGrid.Tile>
  );
}

const range = (from: number, count: number) => Array.from({ length: count }, (_, index) => from + index);

const meta = {
  title: 'Components/TileGrid',
  component: TileGrid,
  tags: ['autodocs'],
  args: { label: 'Items', children: null },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<TileGridProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 120 tiles in 8 sections, with a current and a next tile. */
export const Sections: Story = {
  render: (args) => (
    <TileGrid label={args.label}>
      {range(0, 8).map((section) => (
        <TileGrid.Section key={section} id={`part-${section + 1}`} title={`Part ${section + 1}`}>
          {range(section * 15 + 1, 15).map((n) => (
            <Tile key={n} n={n} />
          ))}
        </TileGrid.Section>
      ))}
    </TileGrid>
  ),
  play: async ({ canvasElement }) => {
    open.mockClear();
    const grid = within(canvasElement).getByRole('grid', { name: 'Items' });
    await expect(within(grid).getByRole('row', { name: '41: done' })).toHaveAttribute('aria-current', 'true');
    within(grid).getByRole('row', { name: '15: unsure' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    const first = within(grid).getByRole('row', { name: '16: done' });
    await waitFor(() => expect(first).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await expect(open).toHaveBeenCalledWith('16');
  },
};

/** Tiles without sections, and a decorative strip along each bottom edge. */
export const WithStrip: Story = {
  render: (args) => (
    <TileGrid label={args.label}>
      {range(36, 12).map((n) => (
        <Tile key={n} n={n} strip={<Strip share={(n * 37) % 100} />} />
      ))}
    </TileGrid>
  ),
};

/** Links: each tile opens its own page. */
export const Links: Story = {
  render: (args) => (
    <TileGrid label={args.label}>
      {range(1, 8).map((n) => (
        <TileGrid.Tile key={n} id={String(n)} label={`${n}: open`} icon={<StateIcon state="open" />} href={`#item-${n}`}>
          {n}
        </TileGrid.Tile>
      ))}
    </TileGrid>
  ),
};

/** Each state painted through its documented hook, without interaction. */
export const States: Story = {
  render: () => (
    <div className="kit-tile-grid">
      <StateHooks className="kit-tile-grid__tile" variants={['default']} hooks={['current', 'next', 'hovered', 'pressed', 'focus-visible']}>
        {() => (
          <>
            <span className="kit-tile-grid__icon">
              <StateIcon state="done" />
            </span>
            <span className="kit-tile-grid__label">41</span>
          </>
        )}
      </StateHooks>
    </div>
  ),
};
