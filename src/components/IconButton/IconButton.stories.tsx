import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { iconPath, iconViewBox } from '../../icons';
import { Avatar } from '../Avatar';
import { Icon as KitIcon } from '../Icon';
import { StateHooks } from '../../stories/StateHooks';
import { IconButton, type IconButtonVariant } from './IconButton';
import { TooltiplessIconButton } from './TooltiplessIconButton';

const variants: IconButtonVariant[] = ['standard', 'tonal', 'filled', 'outlined'];

const docs = `
An icon-only action with a required \`label\`. The label is the accessible name and also shows as a tooltip on hover and keyboard focus. The tooltip portals into the nearest element with \`data-theme\`, \`data-mode\`, \`data-contrast\` or \`data-density\`, so scoped tokens apply.

**Props:** \`icon\`, \`label\` (required), \`variant\` (\`standard\` | \`tonal\` | \`filled\` for a screen's one primary action | \`outlined\` beside text), \`isPending\` (actions only), \`badge\` (a count on the icon's top-end corner, Material 3's large badge; none when 0 or left out; hidden from assistive technology, so put the count in \`label\` too, such as "Notifications, 3 unread"), \`badgeMax\` (the largest count shown; more reads as "99+" by default), \`href\` (link form), \`className\`, and every React Aria Button or Link prop. With \`href\` it renders a React Aria \`Link\` with the same look and tooltip, for navigations that look like icon buttons. \`preventFocusOnPress\` keeps focus where it is when pressed, for toolbars beside a text editor.

**Toggle:** \`isSelected\` (actions only; with \`href\` it is a type error) makes the button a toggle, written as \`aria-pressed\` and \`[data-selected]\`, such as a format at the caret in a formatting toolbar (see TextArea's FormattingToolbar). A pressed toggle sits on the selected container with an edge drawn inside it, so pressed differs from unpressed by more than colour. Leave it out for a plain action; \`isSelected={false}\` is an unpressed toggle (\`aria-pressed="false"\`).

**Without a tooltip:** \`TooltiplessIconButton\` takes the same props (except \`badge\`, \`badgeMax\` and \`isSelected\`) and has the same look, name and link form, without the hover and focus tooltip. It lives in its own module and imports no tooltip or overlay code, so a page whose icon buttons are all tooltip-free does not ship React Aria's tooltip (about 6 KB gzip). Its \`label\` is still required and is still the accessible name. A visible tooltip helps pointer users discover what an unlabeled icon does, so keep \`IconButton\` for most icons; use \`TooltiplessIconButton\` for touch-first toggles whose meaning is clear from the icon, such as a menu toggle. Importing \`IconButton\` anywhere on the page brings the tooltip back.

**Classes:** \`kit-icon-button\`, \`kit-icon-button__icon\`, \`kit-icon-button__badge\`, \`kit-icon-button__tooltip\`, \`kit-spinner\`.

**State hooks:** \`[data-variant]\`, \`[data-selected]\` (a pressed toggle), \`[data-hovered]\`, \`[data-focus-visible]\`, \`[data-pressed]\`, \`[data-disabled]\`, \`[data-pending]\`; tooltip \`[data-entering]\`, \`[data-exiting]\`, \`[data-placement]\`.

**Custom properties:** \`--kit-comp-icon-button-standard-icon\`, \`--kit-comp-icon-button-tonal-container\`, \`--kit-comp-icon-button-tonal-icon\`, \`--kit-comp-icon-button-filled-container\`, \`--kit-comp-icon-button-filled-icon\`, \`--kit-comp-icon-button-outlined-icon\`, \`--kit-comp-icon-button-outlined-outline\`, \`--kit-comp-icon-button-outlined-outline-width\`, \`--kit-comp-icon-button-disabled-container\`, \`--kit-comp-icon-button-disabled-icon\`, \`--kit-comp-icon-button-selected-container\`, \`--kit-comp-icon-button-selected-icon\`, \`--kit-comp-icon-button-selected-edge\`, \`--kit-comp-icon-button-selected-edge-width\`, \`--kit-comp-icon-button-shape\`, \`--kit-comp-icon-button-icon-size\`, \`--kit-comp-icon-button-tooltip-container\`, \`--kit-comp-icon-button-tooltip-label\`, \`--kit-comp-icon-button-tooltip-shape\`, \`--kit-comp-icon-button-tooltip-padding-block\`, \`--kit-comp-icon-button-tooltip-padding-inline\`, \`--kit-comp-icon-button-tooltip-label-*\`, \`--kit-comp-icon-button-badge-container\`, \`--kit-comp-icon-button-badge-label\`, \`--kit-comp-icon-button-badge-height\`, \`--kit-comp-icon-button-badge-padding-inline\`, \`--kit-comp-icon-button-badge-shape\`, \`--kit-comp-icon-button-badge-overlap-inline\` and \`-overlap-block\` (how far the badge's bottom-start corner reaches over the icon from its top-end corner; in px, so larger text grows the badge away from the glyph), \`--kit-comp-icon-button-badge-label-*\`. Shared: \`--kit-sys-target-min\` (the button's size), \`--kit-sys-focus-*\`, \`--kit-sys-state-*\`.
`;

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  args: { label: 'Add item', icon: <Icon name="add" />, onPress: fn() },
  argTypes: { variant: { control: 'inline-radio', options: variants }, icon: { control: false } },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {
  args: { variant: 'standard' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add item' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};

export const Tonal: Story = { args: { variant: 'tonal' } };

export const Filled: Story = { args: { variant: 'filled' } };

export const Outlined: Story = { args: { variant: 'outlined' } };

export const TooltipOnFocus: Story = {
  args: { variant: 'tonal' },
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('button', { name: 'Add item' })).toHaveFocus();
    await expect(await within(canvasElement.ownerDocument.body).findByRole('tooltip')).toHaveTextContent('Add item');
  },
};

export const Disabled: Story = {
  render: (args) => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <IconButton key={variant} {...args} variant={variant} isDisabled />
      ))}
    </div>
  ),
};

export const Pending: Story = {
  render: (args) => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <IconButton key={variant} icon={args.icon} label={args.label} variant={variant} isPending />
      ))}
    </div>
  ),
};

export const AsLink: Story = {
  render: (args) => (
    <div className="kit-showcase__row">
      {variants.map((variant) => (
        <IconButton key={variant} icon={args.icon} label={`Open settings (${variant})`} variant={variant} href="#settings" />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const links = within(canvasElement).getAllByRole('link');
    await expect(links).toHaveLength(variants.length);
    await expect(links[0]).toHaveAttribute('href', '#settings');
    await expect(links[0]).toHaveClass('kit-icon-button');
  },
};

export const StateHooksMatrix: Story = {
  name: 'State hooks',
  render: () => (
    <StateHooks className="kit-icon-button" variants={variants}>
      {() => (
        <span className="kit-icon-button__icon">
          <Icon name="check" />
        </span>
      )}
    </StateHooks>
  ),
};

/** \`preventFocusOnPress\` keeps focus (and a caret) where it is, for toolbars beside a text editor. */
export const KeepsFocusOnPress: Story = {
  args: { preventFocusOnPress: true },
  render: (args) => (
    <div className="kit-showcase__row">
      <input aria-label="Draft" defaultValue="Some text" />
      <IconButton {...args} />
    </div>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const draft = canvas.getByRole('textbox', { name: 'Draft' });
    await userEvent.click(draft);
    await userEvent.click(canvas.getByRole('button', { name: 'Add item' }));
    await expect(args.onPress).toHaveBeenCalledTimes(1);
    await expect(draft).toHaveFocus();
  },
};

/** \`TooltiplessIconButton\`: the same button and accessible name, with no tooltip on hover or focus. */
export const WithoutTooltip: Story = {
  render: (args) => <TooltiplessIconButton variant="tonal" icon={<Icon name="menu" />} label="Menu" onPress={args.onPress} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Menu' });
    await expect(button).toHaveClass('kit-icon-button');
    await expect(button).toHaveAttribute('data-variant', 'tonal');
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.hover(button);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await expect(within(canvasElement.ownerDocument.body).queryByRole('tooltip')).toBeNull();
    await userEvent.keyboard('{Enter}');
    await expect(args.onPress).toHaveBeenCalledTimes(1);
  },
};

/** Content larger than the 24px icon slot, such as a 40px Avatar, keeps its size and centres on the button (#95). */
export const WithAvatar: Story = {
  render: (args) => <IconButton icon={<Avatar initials="A" />} label="Account" onPress={args.onPress} />,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Account' });
    const avatar = button.querySelector('.kit-avatar');
    await expect(avatar).not.toBeNull();
    const outer = button.getBoundingClientRect();
    const inner = avatar!.getBoundingClientRect();
    await expect(Math.abs(inner.left + inner.width / 2 - (outer.left + outer.width / 2))).toBeLessThan(1);
    await expect(Math.abs(inner.top + inner.height / 2 - (outer.top + outer.height / 2))).toBeLessThan(1);
  },
};

const bell = (
  <KitIcon
    glyph={
      <svg viewBox={iconViewBox} fill="currentColor" focusable="false" aria-hidden="true">
        <path d={iconPath('notifications')} />
      </svg>
    }
  />
);

/** A notifications bell with an unread count (#195): the count sits on the icon's top-end corner, and the label says it. */
export const WithBadge: Story = {
  render: () => (
    <div className="kit-showcase__row" data-proof="badge">
      <IconButton icon={bell} label="Notifications, 3 unread" badge={3} />
      <IconButton icon={bell} label="Notifications, 120 unread" badge={120} />
      <IconButton icon={bell} label="Notifications, 64 unread" badge={64} badgeMax={50} variant="tonal" />
      <IconButton icon={bell} label="Notifications" badge={0} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Notifications, 120 unread' })).toHaveTextContent('99+');
    await expect(canvas.getByRole('button', { name: 'Notifications, 64 unread' })).toHaveTextContent('50+');
  },
};

const boldGlyph = (
  <KitIcon
    glyph={
      <svg viewBox={iconViewBox} fill="currentColor" focusable="false" aria-hidden="true">
        <path d={iconPath('format_bold')} />
      </svg>
    }
  />
);

/** A toggle (#193): \`isSelected\` writes \`aria-pressed\`; pressed sits on a filled container with an inner edge. */
export const Toggle: Story = {
  render: () => (
    <div className="kit-showcase__row">
      <IconButton icon={boldGlyph} label="Bold" isSelected />
      <IconButton icon={boldGlyph} label="Bold, off" isSelected={false} />
      <IconButton icon={boldGlyph} label="Bold, pressed and disabled" isSelected isDisabled />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Bold, off' })).toHaveAttribute('aria-pressed', 'false');
  },
};
