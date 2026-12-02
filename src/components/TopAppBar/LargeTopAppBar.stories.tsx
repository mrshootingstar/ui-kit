import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';
import { expect, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { IconButton } from '../IconButton';
import { LargeTopAppBar } from './LargeTopAppBar';

const docs = `
The bar at the top of a main screen (a \`header\` landmark) with a large title: a bar row with an optional navigation action and the screen's actions, and below it a band whose title is the screen's heading (level 1 by default). It sticks to the top of its scrolling ancestor, so place it first inside the element that scrolls (or the page). As the content scrolls, the band slides under the row; once it is gone the bar gets \`[data-collapsed]\`, the row takes its scrolled container colour and shows the title at the small size. The band sits on the surface-container tier, like TopAppBar, and the collapsed row steps up to surface-container-high; set \`--kit-comp-top-app-bar-large-container\` (with the title and icon colours, and \`--kit-comp-icon-button-standard-icon\` for IconButtons) on a scope for a brand band. Colour and title changes follow the motion tokens, which reduced motion shortens to nothing; the band itself moves only with the scroll. The large title wraps at 200% text and never scrolls sideways.

**Props:** \`title\`, \`headingLevel\` (1 or 2), \`leading\`, \`actions\`, \`className\`, \`ref\` (the \`header\`). It shares TopAppBar's row and its \`--kit-comp-top-app-bar-*\` row tokens.

**Classes:** \`kit-large-top-app-bar\`, \`kit-large-top-app-bar__bar\` (also \`kit-top-app-bar\`), \`kit-large-top-app-bar__compact-title\` (also \`kit-top-app-bar__title\`), \`kit-top-app-bar__leading\`, \`kit-top-app-bar__actions\`, \`kit-large-top-app-bar__band\`, \`kit-large-top-app-bar__title\`.

**State hooks:** \`[data-collapsed]\` on the bar once the band has scrolled under the row.

**Custom properties:** \`--kit-comp-top-app-bar-large-container\`, \`--kit-comp-top-app-bar-large-scrolled-container\`, \`--kit-comp-top-app-bar-large-title\`, \`--kit-comp-top-app-bar-large-icon\`, \`--kit-comp-top-app-bar-large-layer\`, \`--kit-comp-top-app-bar-large-band-padding-{block-start,block-end,inline}\`, \`--kit-comp-top-app-bar-large-title-{font,width,size,weight,line-height,tracking}\`, and the row's \`--kit-comp-top-app-bar-height\`, \`-padding-inline\`, \`-gap\`, \`-shape\`, \`-title-*\` (the small title's type).
`;

const meta = {
  title: 'Components/LargeTopAppBar',
  component: LargeTopAppBar,
  tags: ['autodocs'],
  args: {
    title: 'Library',
    leading: <IconButton icon={<Icon name="menu" />} label="Open menu" />,
    actions: <IconButton icon={<Icon name="search" />} label="Search" />,
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof LargeTopAppBar>;

export default meta;
type Story = StoryObj<typeof meta>;

const scroller: CSSProperties = { blockSize: '20rem', overflow: 'auto' };

const placeholderRows = Array.from({ length: 24 }, (_, index) => (
  <p key={index} className="kit-showcase__text">
    Placeholder row {index + 1}
  </p>
));

export const TitleOnly: Story = {
  args: { leading: undefined, actions: undefined },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 1, name: 'Library' })).toBeInTheDocument();
  },
};

export const WithActions: Story = {
  args: {
    actions: (
      <>
        <IconButton icon={<Icon name="search" />} label="Search" />
        <IconButton icon={<Icon name="moreVert" />} label="More actions" />
      </>
    ),
  },
};

/** Scroll inside the frame: the band slides under the row, then the row shows the small title. */
export const CollapseOnScroll: Story = {
  render: (args) => (
    <div style={scroller}>
      <LargeTopAppBar {...args} />
      {placeholderRows}
    </div>
  ),
};

/** A long title wraps in the band; at 200% text it stays inside the window. */
export const LongTitle: Story = {
  args: { title: 'A long main screen title that wraps onto a second line PLANT-REFERENCE-0123456789' },
};

/** A project sets a brand band through the component tokens alone. */
export const BrandBand: Story = {
  render: (args) => (
    <div
      style={
        {
          '--kit-comp-top-app-bar-large-container': 'var(--kit-sys-color-primary-container)',
          '--kit-comp-top-app-bar-large-scrolled-container': 'var(--kit-sys-color-primary-container)',
          '--kit-comp-top-app-bar-large-title': 'var(--kit-sys-color-on-primary-container)',
          '--kit-comp-top-app-bar-large-icon': 'var(--kit-sys-color-on-primary-container)',
          '--kit-comp-icon-button-standard-icon': 'var(--kit-sys-color-on-primary-container)',
          ...scroller,
        } as CSSProperties
      }
    >
      <LargeTopAppBar {...args} />
      {placeholderRows}
    </div>
  ),
};
