import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { MediaGrid, type MediaGridProps } from './MediaGrid';

const docs = `
A grid of picture and video thumbnails, such as a media library or a pick-from-library sheet. Built on React Aria \`GridList\` (grid layout): arrow keys move across the grid, Enter or a press opens an item through \`onAction\`. As many columns as fit, never narrower than \`--kit-comp-media-grid-size\`; each item is a square picture (the caller's \`img\`, cropped to fill) with a caption below.

**Choosing:** \`selectionMode="multiple"\` adds a check box in each picture's top start corner: the drawn box is \`--kit-comp-media-grid-check-size\` (24px) and its hit area is padded out to \`--kit-comp-media-grid-check-target-size\` (48px by default, never below the 24px target floor), so the status chip at the top end stays clear of it. A chosen item has a filled check and a thick ring over the picture, never colour alone. \`selectedKeys\` / \`defaultSelectedKeys\` and \`onSelectionChange(keys)\` use an array in choosing order (a new key is always last); \`showOrder\` shows each chosen item's place in that order in its check box. \`disabledKeys\` cannot be chosen but can still be focused and opened; such an item has a faded picture, a dashed edge and its \`disabledReason\` in place of \`detail\`.

**Status:** \`status\` puts a short opaque chip with a raised edge on the picture's top end, such as "In this post", read with the item; the caption keeps its detail line. Class \`kit-media-grid__status\`, tokens \`--kit-comp-media-grid-status-*\`.

**Video:** \`kind="video"\` draws a video mark on the picture's bottom start corner; it is decorative, so say "video" in \`name\` or \`detail\`.

**MediaGrid props:** \`label\`, \`children\`, \`selectionMode\` (\`none\` | \`multiple\`), \`selectedKeys\`, \`defaultSelectedKeys\`, \`onSelectionChange\`, \`showOrder\`, \`onAction\`, \`disabledKeys\`, \`className\`. **MediaGrid.Item props:** \`id\`, \`label\` (for typing to find it), \`thumb\`, \`name\`, \`detail\`, \`kind\` (\`image\` | \`video\`), \`disabledReason\`, \`className\`.

**Classes:** \`kit-media-grid\`, \`kit-media-grid__item\`, \`__thumb\`, \`__video\`, \`__check\`, \`__box\`, \`__mark\`, \`__order\`, \`__caption\`, \`__name\`, \`__detail\`, \`__reason\`.

**State hooks:** grid \`[data-selection-mode]\`; item \`[data-kind]\`, \`[data-selected]\`, \`[data-unavailable]\` (in \`disabledKeys\`; it stays focusable), \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`; check box \`[data-selected]\`, \`[data-disabled]\`, \`[data-focus-visible]\`.

**Custom properties:** \`--kit-comp-media-grid-*\`: \`size\`, \`gap\`, \`caption-gap\`, \`thumb-container\`, \`shape\`, \`selected-outline\`, \`selected-outline-width\`, \`check-size\`, \`check-target-size\`, \`check-inset\`, \`check-container\`, \`check-outline\`, \`check-selected-container\`, \`check-selected-label\`, \`check-shape\`, \`video-container\`, \`video-icon\`, \`video-size\`, \`video-shape\`, \`name\`, \`detail\`, \`name-*\` and \`detail-*\` type.
`;

const media = [
  { id: 'harbour', name: 'harbour.jpg', detail: '2.1 MB', hue: 200, status: 'In this post' },
  { id: 'market', name: 'market.mp4', detail: 'Video, 14 MB', hue: 30, kind: 'video' as const },
  { id: 'garden', name: 'garden.jpg', detail: '3.4 MB', hue: 120 },
  { id: 'launch', name: 'launch.mov', detail: 'Video, 2 GB', hue: 280, kind: 'video' as const, reason: 'Too large to post' },
  { id: 'portrait', name: 'portrait.png', detail: '860 KB', hue: 340 },
  { id: 'skyline', name: 'skyline.jpg', detail: '4.0 MB', hue: 50 },
];

function Picture({ hue, name }: { hue: number; name: string }) {
  return (
    <svg viewBox="0 0 4 3" preserveAspectRatio="xMidYMid slice" role="img" aria-label={name}>
      <rect width="4" height="3" fill={`hsl(${hue} 45% 55%)`} />
      <circle cx="3" cy="0.9" r="0.45" fill={`hsl(${hue} 60% 85%)`} />
      <path d="M0 3 L1.4 1.5 L2.4 2.4 L3 1.9 L4 3 Z" fill={`hsl(${hue} 50% 30%)`} />
    </svg>
  );
}

function items() {
  return media.map((item) => (
    <MediaGrid.Item
      key={item.id}
      id={item.id}
      label={item.name}
      thumb={<Picture hue={item.hue} name={item.name} />}
      name={item.name}
      detail={item.detail}
      kind={item.kind}
      disabledReason={item.reason}
      status={'status' in item ? item.status : undefined}
    />
  ));
}

const meta = {
  title: 'Components/MediaGrid',
  component: MediaGrid,
  tags: ['autodocs'],
  args: { label: 'Library', children: null, onAction: fn() },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<MediaGridProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Library: Story = {
  render: (args) => (
    <MediaGrid {...args}>
      {items()}
    </MediaGrid>
  ),
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('img', { name: 'garden.jpg' }));
    await expect(args.onAction).toHaveBeenCalledWith('garden');
  },
};

function Picker(args: MediaGridProps) {
  const [keys, setKeys] = useState<string[]>(['garden', 'harbour']);
  return (
    <MediaGrid {...args} selectionMode="multiple" showOrder selectedKeys={keys} onSelectionChange={setKeys} disabledKeys={['launch']}>
      {items()}
    </MediaGrid>
  );
}

export const PickWithOrder: Story = {
  render: (args) => <Picker {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const rows = canvas.getAllByRole('row');
    await expect(within(rows[2]!).getByText('1')).toBeVisible();
    await expect(within(rows[0]!).getByText('2')).toBeVisible();
  },
};
