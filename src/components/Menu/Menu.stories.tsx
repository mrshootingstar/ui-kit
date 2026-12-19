import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '../Button';
import { Icon } from '../../stories/icons';
import { IconButton } from '../IconButton';
import { Menu } from './Menu';

const docs = `
Commands or settings behind a button (React Aria \`MenuTrigger\`, \`Popover\`, \`Menu\`, \`MenuItem\`, \`MenuSection\` and \`Header\`). Arrow keys move, typing jumps to an item, Enter chooses, Escape closes and focus returns to the trigger. With \`selectionMode\`, chosen items show a check mark as well as their fill. The menu portals into the trigger's theme boundary.

**Props:** \`trigger\` (required: a kit \`Button\` or \`IconButton\`), \`isOpen\`, \`defaultOpen\`, \`onOpenChange\`, \`className\`, \`onAction\`, \`selectionMode\`, \`selectedKeys\`, \`defaultSelectedKeys\`, \`onSelectionChange\`, \`disabledKeys\`, \`aria-label\`. Items are \`Menu.Item\` (\`id\`, \`icon\`, \`shortcut\`, \`textValue\`, \`isDisabled\`, \`onAction\`, \`href\`, \`target\`, \`rel\`, \`newTabLabel\`); groups are \`Menu.Section\` (\`title\`).

**Link items:** with \`href\`, an item is a real link (\`<a role="menuitem">\`): Enter or a press follows it, through an app-wide React Aria \`RouterProvider\` if there is one, and the menu's \`onAction\` still runs. With \`target="_blank"\` it opens a new tab: it takes \`rel="noopener noreferrer"\` (unless you set \`rel\`), shows an open-in-new arrow at its end, and its name ends with \`newTabLabel\` (default "opens in a new tab"), read but not shown, as Link does with \`isExternal\`.

**Classes:** \`kit-menu__anchor\`, \`kit-menu__popover\`, \`kit-menu\`, \`kit-menu__section\`, \`kit-menu__header\`, \`kit-menu__item\`, \`kit-menu__check\`, \`kit-menu__icon\`, \`kit-menu__label\`, \`kit-menu__shortcut\`, \`kit-menu__new-tab\` (the new-tab arrow).

**State hooks:** popover \`[data-placement]\`, \`[data-entering]\`, \`[data-exiting]\`; item \`[data-selected]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`, \`[data-selection-mode]\`.

**Custom properties:** \`--kit-comp-menu-container\`, \`--kit-comp-menu-label\`, \`--kit-comp-menu-supporting\`, \`--kit-comp-menu-selected-container\`, \`--kit-comp-menu-selected-label\`, \`--kit-comp-menu-divider\`, \`--kit-comp-menu-divider-width\`, \`--kit-comp-menu-elevation\`, \`--kit-comp-menu-shape\`, \`--kit-comp-menu-min-width\`, \`--kit-comp-menu-max-height\`, \`--kit-comp-menu-padding-block\`, \`--kit-comp-menu-icon-size\`, \`--kit-comp-menu-item-*\`, \`--kit-comp-menu-header-*\`, \`--kit-comp-menu-shortcut-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/Menu',
  component: Menu,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Item actions',
    trigger: <IconButton icon={<Icon name="moreVert" />} label="More actions" />,
    onAction: fn(),
    children: [
      <Menu.Item key="edit" id="edit" shortcut="Ctrl+E">
        Edit
      </Menu.Item>,
      <Menu.Item key="copy" id="copy">
        Duplicate
      </Menu.Item>,
      <Menu.Item key="delete" id="delete" isDisabled>
        Delete
      </Menu.Item>,
    ],
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Menu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Commands: Story = {
  play: async ({ canvasElement, args }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'More actions' });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('menuitem', { name: /Duplicate/ }));
    await expect(args.onAction).toHaveBeenCalledOnce();
    await expect((args.onAction as ReturnType<typeof fn>).mock.calls[0]?.[0]).toBe('copy');
  },
};

export const Open: Story = { args: { defaultOpen: true } };

/** Link items: one to a page in the app, one to an outside page in a new tab. */
export const LinkItems: Story = {
  args: {
    'aria-label': 'Account',
    defaultOpen: true,
    trigger: <Button variant="outlined" iconEnd={<Icon name="expandMore" />}>Account</Button>,
    children: [
      <Menu.Item key="profile" id="profile" href="#profile">
        Profile
      </Menu.Item>,
      <Menu.Item key="help" id="help" href="https://example.com/help/" target="_blank">
        Help
      </Menu.Item>,
      <Menu.Item key="out" id="out">
        Sign out
      </Menu.Item>,
    ],
  },
  play: async ({ canvasElement }) => {
    const help = await within(canvasElement.ownerDocument.body).findByRole('menuitem', { name: 'Help opens in a new tab' });
    await expect(help).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

export const SectionsAndSelection: Story = {
  args: {
    'aria-label': 'View options',
    defaultOpen: true,
    selectionMode: 'single',
    defaultSelectedKeys: ['list'],
    trigger: <Button variant="outlined" iconEnd={<Icon name="expandMore" />}>View</Button>,
    children: [
      <Menu.Section key="layout" title="Layout">
        <Menu.Item id="list">List</Menu.Item>
        <Menu.Item id="grid">Grid</Menu.Item>
      </Menu.Section>,
      <Menu.Section key="sort" title="Sort">
        <Menu.Item id="name">By name</Menu.Item>
        <Menu.Item id="date">By date</Menu.Item>
      </Menu.Section>,
    ],
  },
  play: async ({ canvasElement }) => {
    const item = await within(canvasElement.ownerDocument.body).findByRole('menuitemradio', { name: 'List' });
    await expect(item).toHaveAttribute('aria-checked', 'true');
  },
};
