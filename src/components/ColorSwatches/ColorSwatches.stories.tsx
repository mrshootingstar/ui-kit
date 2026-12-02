import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { StateHooks } from '../../stories/StateHooks';
import { ColorSwatches, type ColorSwatchesProps, type Swatch } from './ColorSwatches';

type Labelled = Extract<ColorSwatchesProps, { label: ReactNode }>;

const docs = `
Pick one colour from a small fixed set of named, square swatches with the house corner (a React Aria \`ListBox\` in grid layout, the structure of React Aria's \`ColorSwatchPicker\`, so swatch colours can be any CSS colour, custom properties included). Arrow keys move between swatches, Space or Enter picks one, and a choice cannot be cleared. Each swatch is at least the target size, is named for screen readers, and shows its name above it on hover and keyboard focus. The chosen swatch shows a check mark and a thicker outline, not colour alone.

**Props:** \`label\`, \`aria-label\` or \`aria-labelledby\` (one is required), \`swatches\` (\`{ id, label, color, onColor? }[]\`; \`color\` is the fill and \`onColor\` the check mark's colour on it, any CSS colour), \`value\`, \`defaultValue\`, \`onChange(id)\`, \`isDisabled\`, \`className\`.

**Classes:** \`kit-color-swatches\`, \`kit-color-swatches__label\`, \`kit-color-swatches__list\`, \`kit-color-swatches__swatch\`, \`kit-color-swatches__check\`, \`kit-color-swatches__tooltip\`.

**State hooks:** root \`[data-disabled]\`; swatch \`[data-selected]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-color-swatches-size\` (never below the target tokens), \`--kit-comp-color-swatches-gap\`, \`--kit-comp-color-swatches-label-gap\`, \`--kit-comp-color-swatches-shape\`, \`--kit-comp-color-swatches-edge\`, \`--kit-comp-color-swatches-edge-width\`, \`--kit-comp-color-swatches-selected-outline\`, \`--kit-comp-color-swatches-selected-outline-width\`, \`--kit-comp-color-swatches-selected-gap\`, \`--kit-comp-color-swatches-selected-gap-width\`, \`--kit-comp-color-swatches-check\` (when a swatch has no \`onColor\`), \`--kit-comp-color-swatches-disabled\`, \`--kit-comp-color-swatches-label\`, \`--kit-comp-color-swatches-label-*\` (type, with \`-width\`); the name tooltip from \`--kit-comp-tooltip-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const swatches: Swatch[] = [
  { id: 'primary', label: 'Primary', color: 'var(--kit-sys-color-primary)', onColor: 'var(--kit-sys-color-on-primary)' },
  { id: 'secondary', label: 'Secondary', color: 'var(--kit-sys-color-secondary)', onColor: 'var(--kit-sys-color-on-secondary)' },
  { id: 'tertiary', label: 'Tertiary', color: 'var(--kit-sys-color-tertiary)', onColor: 'var(--kit-sys-color-on-tertiary)' },
  { id: 'primary-soft', label: 'Soft primary', color: 'var(--kit-sys-color-primary-container)', onColor: 'var(--kit-sys-color-on-primary-container)' },
  { id: 'secondary-soft', label: 'Soft secondary', color: 'var(--kit-sys-color-secondary-container)', onColor: 'var(--kit-sys-color-on-secondary-container)' },
  { id: 'tertiary-soft', label: 'Soft tertiary', color: 'var(--kit-sys-color-tertiary-container)', onColor: 'var(--kit-sys-color-on-tertiary-container)' },
  { id: 'error', label: 'Red', color: 'var(--kit-sys-color-error)', onColor: 'var(--kit-sys-color-on-error)' },
  { id: 'neutral', label: 'Grey', color: 'var(--kit-sys-color-surface-container-highest)', onColor: 'var(--kit-sys-color-on-surface)' },
];

const meta = {
  title: 'Components/ColorSwatches',
  component: ColorSwatches,
  tags: ['autodocs'],
  args: { label: 'Colour', swatches, onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { defaultValue: 'secondary' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('option', { name: 'Tertiary' }));
    await expect(args.onChange).toHaveBeenCalledWith('tertiary');
    await expect(canvas.getByRole('option', { name: 'Tertiary' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const NoneChosen: Story = {};

function Controlled() {
  const [value, setValue] = useState('primary');
  return <ColorSwatches label="Colour" swatches={swatches} value={value} onChange={setValue} />;
}

/** Arrow keys move between swatches; Space picks the focused one. */
export const Keyboard: Story = {
  render: () => <Controlled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight} ');
    await expect(canvas.getByRole('option', { name: 'Secondary' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const Disabled: Story = { args: { defaultValue: 'primary', isDisabled: true } };

export const OutsideLabel: Story = {
  render: () => (
    <div>
      <h3 id="swatches-outside">Item colour</h3>
      <ColorSwatches aria-labelledby="swatches-outside" swatches={swatches.slice(0, 4)} defaultValue="tertiary" />
    </div>
  ),
};

/** Each state painted through its documented hook, without interaction; the name tooltip shows on hovered and focus-visible. */
export const States: Story = {
  render: () => (
    <div className="kit-color-swatches">
      <StateHooks className="kit-color-swatches__swatch" variants={['swatch']} hooks={['selected', 'hovered', 'pressed', 'focus-visible', 'disabled']}>
        {(state) => <span className="kit-color-swatches__tooltip">{state}</span>}
      </StateHooks>
    </div>
  ),
  decorators: [(Story) => <div className="kit-showcase__field" style={{ paddingBlockStart: '3rem', ['--_kit-color-swatches-fill' as string]: 'var(--kit-sys-color-primary)' }}><Story /></div>],
};
