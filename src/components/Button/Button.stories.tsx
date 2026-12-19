import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { StateHooks as StateHooksMatrix } from '../../stories/StateHooks';
import { Button, type ButtonActionProps, type ButtonVariant } from './Button';

const variants: ButtonVariant[] = ['filled', 'tonal', 'secondary', 'danger', 'outlined', 'text'];

const docs = `
Action or navigation. Renders a React Aria \`Button\`, or a React Aria \`Link\` when \`href\` is set.

**Props:** \`variant\` (\`filled\` | \`tonal\` | \`secondary\` (filled in the secondary colour) | \`danger\` for destructive actions | \`outlined\` | \`text\`), \`size\` (\`default\` | \`large\`: 56px tall for one heavy action per screen, same house corner), \`iconStart\`, \`iconEnd\`, \`isPending\` (actions only), \`href\` (link form), \`className\`, \`aria-current\` (both forms, such as \`page\` while the reader is on the page the button opens), \`aria-description\` (both forms: read after the name as the accessible description and never shown; written as a hidden element referenced by \`aria-describedby\`, after any of the caller's, rather than as the ARIA 1.3 attribute, so every browser and screen reader reads it), and every React Aria Button or Link prop. \`preventFocusOnPress\` keeps focus where it is when the action is pressed, for toolbars beside a text editor.

**Classes:** \`kit-button\`, \`kit-button__label\`, \`kit-button__icon\`, \`kit-spinner\`.

**State hooks:** \`[data-variant]\`, \`[data-size]\`, \`[data-hovered]\`, \`[data-focus-visible]\`, \`[data-pressed]\`, \`[data-disabled]\`, \`[data-pending]\`.

**Custom properties:** \`--kit-comp-button-filled-container\`, \`--kit-comp-button-filled-label\`, \`--kit-comp-button-tonal-container\`, \`--kit-comp-button-tonal-label\`, \`--kit-comp-button-secondary-container\`, \`--kit-comp-button-secondary-label\`, \`--kit-comp-button-danger-container\`, \`--kit-comp-button-danger-label\`, \`--kit-comp-button-outlined-outline\`, \`--kit-comp-button-outlined-outline-width\`, \`--kit-comp-button-outlined-label\`, \`--kit-comp-button-text-label\`, \`--kit-comp-button-disabled-container\`, \`--kit-comp-button-disabled-label\`, \`--kit-comp-button-shape\`, \`--kit-comp-button-padding-inline\`, \`--kit-comp-button-padding-inline-text\`, \`--kit-comp-button-gap\`, \`--kit-comp-button-icon-size\`, \`--kit-comp-button-label-font\`, \`--kit-comp-button-label-size\`, \`--kit-comp-button-label-line-height\`, \`--kit-comp-button-label-weight\`, \`--kit-comp-button-label-tracking\`, \`--kit-comp-button-large-height\`, \`--kit-comp-button-large-padding-inline\`, \`--kit-comp-button-large-padding-inline-text\`, \`--kit-comp-button-large-gap\`, \`--kit-comp-button-large-icon-size\`, \`--kit-comp-button-large-label-font\`, \`--kit-comp-button-large-label-size\`, \`--kit-comp-button-large-label-line-height\`, \`--kit-comp-button-large-label-weight\`, \`--kit-comp-button-large-label-tracking\`, \`--kit-comp-spinner-*\`. Shared: \`--kit-sys-target-min\`, \`--kit-sys-density-scale\`, \`--kit-sys-focus-*\`, \`--kit-sys-state-*\` (\`--kit-sys-state-disabled-outline-style\` draws the disabled edge).
`;

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Save', onPress: fn() },
  argTypes: { variant: { control: 'inline-radio', options: variants } },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Filled: Story = {
  args: { variant: 'filled' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Save' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};

export const Tonal: Story = { args: { variant: 'tonal' } };

export const Secondary: Story = { args: { variant: 'secondary' } };

export const Danger: Story = { args: { variant: 'danger', children: 'Delete' } };

export const Outlined: Story = { args: { variant: 'outlined' } };

export const Text: Story = { args: { variant: 'text' } };

export const WithIcons: Story = {
  render: (args) => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} iconStart={<Icon name="add" />}>
          Add item
        </Button>
      ))}
      <Button {...args} iconEnd={<Icon name="arrowForward" />}>
        Continue
      </Button>
    </div>
  ),
};

/** \`size="large"\`: 56px tall with a title-size label, for the one heavy action on a screen. */
export const Large: Story = {
  args: { size: 'large' },
  render: (args) => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} iconStart={<Icon name="add" />}>
          Add item
        </Button>
      ))}
      <Button {...args} isDisabled>
        Disabled
      </Button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button', { name: 'Add item' });
    for (const button of buttons) await expect(button).toHaveAttribute('data-size', 'large');
  },
};

export const AsLink: Story = {
  args: { onPress: undefined },
  render: () => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <Button key={variant} variant={variant} href="#example">
          Open guide
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole('link', { name: 'Open guide' });
    await expect(links).toHaveLength(variants.length);
    await expect(links[0]).toHaveAttribute('href', '#example');
  },
};

/** A header action that opens the reader's own page: \`aria-current="page"\` while they are on it, and a description read after its name. */
export const CurrentAndDescribed: Story = {
  args: { variant: 'text', children: 'You', 'aria-current': 'page', 'aria-description': 'Your progress and settings', iconStart: <Icon name="person" /> },
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'You' });
    await expect(button).toHaveAttribute('aria-current', 'page');
    await expect(button).toHaveAccessibleDescription('Your progress and settings');
  },
};

export const Disabled: Story = {
  render: (args) => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <Button key={variant} {...args} variant={variant} isDisabled>
          Save
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const [first] = within(canvasElement).getAllByRole('button', { name: 'Save' });
    await userEvent.click(first!);
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

export const Pending: Story = {
  render: (args) => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <Button key={variant} {...(args as ButtonActionProps)} variant={variant} isPending>
          Saving
        </Button>
      ))}
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const [first] = within(canvasElement).getAllByRole('button', { name: 'Saving' });
    await userEvent.click(first!);
    await expect(args.onPress).not.toHaveBeenCalled();
  },
};

/** A save that fails: the button goes pending, then the view replaces it with a message after `goneAfter` ms. */
function SaveThatFails({ goneAfter }: { goneAfter: number }) {
  const [state, setState] = useState<'idle' | 'pending' | 'failed'>('idle');
  useEffect(() => {
    if (state !== 'pending') return;
    const timer = setTimeout(() => setState('failed'), goneAfter);
    return () => clearTimeout(timer);
  }, [state, goneAfter]);
  return state === 'failed' ? (
    <p role="status">Not saved. Try again later.</p>
  ) : (
    <Button isPending={state === 'pending'} onPress={() => setState('pending')}>
      Save
    </Button>
  );
}

/**
 * The view replaces a pending button (#189): its pending announcement names it by reference, so the
 * button drops it as it leaves, and no unnamed \`role="img"\` is left in the live announcer. The visual
 * suite presses it and runs axe while the announcement would still be there.
 */
export const PendingThenGone: Story = { render: () => <SaveThatFails goneAfter={600} /> };

/** As above, gone before React Aria adds its first announcement on the page (100ms). */
export const PendingThenGoneQuickly: Story = { render: () => <SaveThatFails goneAfter={20} /> };

/** Every variant in every state hook, painted through the documented data-* attributes. */
export const StateHooks: Story = {
  render: () => (
    <StateHooksMatrix className="kit-button" variants={variants}>
      {(state) => <span className="kit-button__label">{state}</span>}
    </StateHooksMatrix>
  ),
};

/** \`preventFocusOnPress\` keeps focus (and a caret) where it is, for toolbars beside a text editor. */
export const KeepsFocusOnPress: Story = {
  args: { preventFocusOnPress: true, variant: 'tonal' },
  render: (args) => (
    <div className="kit-showcase__row">
      <input aria-label="Draft" defaultValue="Some text" />
      <Button {...args} />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const draft = canvas.getByRole('textbox', { name: 'Draft' });
    await userEvent.click(draft);
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(draft).toHaveFocus();
  },
};
