import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Link } from './Link';

const docs = `
Inline navigation inside running text (React Aria \`Link\`). Always underlined, so it never relies on colour alone; \`aria-current\` marks the current page. For a link that looks like a button, use \`Button\` with \`href\`.

**External:** \`isExternal\` opens the link in a new tab (\`target="_blank"\`, \`rel="noopener noreferrer"\`, overriding \`target\` and \`rel\`), draws the kit's open-in-new arrow after the text, and adds \`newTabLabel\` (default "opens in a new tab"; pass a translated one) as visually hidden text inside the link, so its accessible name starts with the visible text ("Official source opens in a new tab") and no \`aria-label\` replaces it. An \`iconEnd\` you pass replaces the arrow; the new tab and the hidden words stay.

**Props:** \`iconStart\`, \`iconEnd\`, \`isExternal\`, \`newTabLabel\`, \`className\`, \`href\`, \`target\`, \`rel\`, \`aria-current\`, \`isDisabled\`, \`onPress\`.

**Classes:** \`kit-link\`, \`kit-link__icon\`, \`kit-mark\` (the built-in open-in-new arrow inside \`kit-link__icon\`, \`[data-mark="open-in-new"]\`).

**State hooks:** \`[data-current]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-link-label\`, \`--kit-comp-link-current-label\`, \`--kit-comp-link-current-weight\`, \`--kit-comp-link-disabled\`, \`--kit-comp-link-underline-width\`, \`--kit-comp-link-underline-width-hover\`, \`--kit-comp-link-underline-offset\`, \`--kit-comp-link-icon-size\`, \`--kit-comp-link-icon-gap\`, \`--kit-comp-link-shape\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/Link',
  component: Link,
  tags: ['autodocs'],
  args: { href: '#terms', children: 'terms of use' },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <p>Read the <Story /> before you start.</p>],
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'terms of use' })).toHaveAttribute('href', '#terms');
  },
};

export const WithIcon: Story = { args: { children: 'official guide', iconEnd: <Icon name="openInNew" />, target: '_blank' } };

export const External: Story = {
  args: { href: 'https://example.com/', isExternal: true, children: 'Official source' },
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Official source opens in a new tab' });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  },
};

export const Current: Story = {
  args: { 'aria-current': 'page', children: 'this page' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link')).toHaveAttribute('data-current', 'true');
  },
};

export const Disabled: Story = { args: { isDisabled: true } };
