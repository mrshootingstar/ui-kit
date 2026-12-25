import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { PressTarget, type PressTargetProps } from './PressTarget';

const docs = `
A pressable with no geometry of its own, for content the caller positions: labels pinned over a canvas or video scene, markers along a timeline. Built on React Aria \`Button\`, so it presses by pointer, touch, Enter and Space, and shows focus only for keyboard focus.

The kit paints only the states: the focus ring, a state layer over the caller's paint (a background image, so paint the fill with \`background-color\`, not the \`background\` shorthand; it follows the caller's corners), the pressed and disabled looks and the target floor (at least the target size wide and tall, centring the content). It has no container fill, shape, padding or size beyond that floor; the caller's \`className\` paints the content and \`style\` places it.

**Props:** \`children\` (visible content, the accessible name) or \`aria-label\` (required when the content is not text; one of the two is always given), \`aria-current\` (on the target whose item is shown now, such as the tile in a preview; the kit draws nothing for it, so mark it for sighted readers in your own paint, by more than colour), \`isDisabled\`, \`onPress\`, \`onHoverChange(isHovering)\`, \`onFocusChange(isFocused)\`, \`className\`, \`style\` (position), \`ref\` (the \`button\`).

**Classes:** \`kit-press-target\`.

**State hooks:** \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-press-target-focus-offset\`, \`--kit-comp-press-target-disabled-opacity\`. Shared: \`--kit-sys-focus-width\`, \`--kit-sys-focus-color\`, \`--kit-sys-state-hover\`, \`--kit-sys-state-pressed\`, \`--kit-sys-state-focus\`, \`--kit-sys-target-min\`, \`--kit-sys-target-floor\`.
`;

const meta = {
  title: 'Components/PressTarget',
  component: PressTarget,
  tags: ['autodocs'],
  args: { onPress: fn(), children: 'Answer' },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<PressTargetProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Labels placed over a scene; Tab shows the focus ring and a press fires. */
export const OverAScene: Story = {
  render: (args) => (
    <div className="kit-showcase__stage">
      <PressTarget className="kit-showcase__tag" style={{ left: '25%', top: '40%' }} onPress={args.onPress}>
        North tower
      </PressTarget>
      <PressTarget className="kit-showcase__tag" style={{ left: '70%', top: '65%' }} onPress={args.onPress}>
        Old bridge
      </PressTarget>
      <PressTarget className="kit-showcase__tag" style={{ left: '50%', top: '20%' }} isDisabled>
        Closed gate
      </PressTarget>
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    const tower = canvas.getByRole('button', { name: 'North tower' });
    await expect(tower).toHaveFocus();
    await expect(tower).toHaveAttribute('data-focus-visible', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole('button', { name: 'Old bridge' }));
    await expect(args.onPress).toHaveBeenCalledTimes(2);
    await expect(canvas.getByRole('button', { name: 'Closed gate' })).toBeDisabled();
  },
};

/** A rail of tiles beside a preview: the shown tile carries \`aria-current\` and the caller's own mark. */
export const CurrentTile: Story = {
  render: () => <Rail />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Harbour' }));
    await expect(canvas.getByRole('button', { name: 'Harbour' })).toHaveAttribute('aria-current', 'true');
    await expect(canvas.getByRole('button', { name: 'Garden' })).not.toHaveAttribute('aria-current');
  },
};

function Rail() {
  const [shown, setShown] = useState('Garden');
  return (
    <div className="kit-showcase__stack">
      <div className="kit-showcase__row">
        {['Garden', 'Harbour', 'Market'].map((name) => (
          <PressTarget key={name} className="kit-showcase__tag" aria-current={name === shown || undefined} onPress={() => setShown(name)}>
            {name === shown ? <strong>{name}</strong> : name}
          </PressTarget>
        ))}
      </div>
      <p className="kit-showcase__text">{`Showing ${shown}`}</p>
    </div>
  );
}

function Timeline() {
  const [hovered, setHovered] = useState(false);
  return (
    <div className="kit-showcase__stack">
      <div className="kit-showcase__stage">
        <PressTarget className="kit-showcase__tag" style={{ left: '30%', top: '50%' }} aria-label="Jump to 1:20" onHoverChange={setHovered}>
          <span aria-hidden="true">▲</span>
        </PressTarget>
      </div>
      <p className="kit-showcase__text">{hovered ? 'Pointing at 1:20' : 'Point at the marker'}</p>
    </div>
  );
}

/** A marker whose content is not text, named by \`aria-label\`; \`onHoverChange\` reports pointing. */
export const Marker: Story = {
  render: () => <Timeline />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.hover(canvas.getByRole('button', { name: 'Jump to 1:20' }));
    await expect(canvas.getByText('Pointing at 1:20')).toBeInTheDocument();
  },
};
