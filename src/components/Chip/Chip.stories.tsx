import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { StateHooks } from '../../stories/StateHooks';
import { Icon } from '../../stories/icons';
import { Chip } from './Chip';

const docs = `
A compact filter, action or link, or a status. \`kind="status"\` is not interactive (a \`span\`, no target row): it shows a state as an icon and a word in a status role's colours (\`status\`: \`neutral\` | \`success\` | \`warning\` | \`error\`), or a tag that is not a state, such as a feature or the current item, in a brand role's container (\`primary\` | \`tertiary\`), or something planned but not yet real, such as an upcoming date, with a dashed outline and no fill (\`projected\`), apart from filter and assist chips. \`kind="filter"\` is a React Aria \`ToggleButton\` that shows a check mark while selected; \`kind="assist"\` a \`Button\`; \`kind="link"\` a \`Link\` with a required \`href\`. The visible chip sits inside a target-height row.

**Props:** \`kind\` (\`filter\` | \`assist\` | \`link\` | \`status\`), \`status\` and \`icon\` for status, \`iconStart\`, \`iconEnd\`, \`className\`, \`isSelected\`, \`defaultSelected\`, \`onChange\` for filter; \`onPress\` for assist; \`href\`, \`target\` for link; \`isDisabled\`.

**Classes:** \`kit-chip\`, \`kit-chip__container\`, \`kit-chip__icon\`, \`kit-chip__label\`.

**State hooks:** \`[data-kind]\`, \`[data-status]\` (status chips), \`[data-selected]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-chip-container\` (an unchosen chip's fill; \`transparent\` by default, set a surface-container tier for chips on a tinted page), \`--kit-comp-chip-height\`, \`--kit-comp-chip-padding-inline\`, \`--kit-comp-chip-gap\`, \`--kit-comp-chip-icon-size\`, \`--kit-comp-chip-outline\`, \`--kit-comp-chip-outline-width\`, \`--kit-comp-chip-status-outline\` (a status chip's outline, \`transparent\` by default; a projected chip keeps its own), \`--kit-comp-chip-status-outline-width\`, \`--kit-comp-chip-label\`, \`--kit-comp-chip-icon\`, \`--kit-comp-chip-selected-container\`, \`--kit-comp-chip-selected-label\`, \`--kit-comp-chip-disabled\`, \`--kit-comp-chip-shape\`, \`--kit-comp-chip-label-*\`, \`--kit-comp-chip-status-icon-size\`, \`--kit-comp-chip-status-{neutral,success,warning,error,primary,tertiary}-container\`, \`--kit-comp-chip-status-{neutral,success,warning,error,primary,tertiary}-label\`, \`--kit-comp-chip-status-projected-outline\`, \`--kit-comp-chip-status-projected-label\`. Shared: \`--kit-sys-target-min\`, \`--kit-sys-focus-*\`, \`--kit-sys-state-*\`.
`;

const meta = {
  title: 'Components/Chip',
  component: Chip,
  tags: ['autodocs'],
  args: { kind: 'filter', children: 'Unread' },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Chip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Filter: Story = {
  render: () => <Chip kind="filter">Unread</Chip>,
  play: async ({ canvasElement }) => {
    const chip = within(canvasElement).getByRole('button', { name: 'Unread' });
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
  },
};

/** \`--kit-comp-chip-container\` gives unchosen chips a surface-container fill, for chips on a tinted page. */
export const FilledContainer: Story = {
  render: () => (
    <div style={{ '--kit-comp-chip-container': 'var(--kit-sys-color-surface-container-low)', display: 'flex', gap: 'var(--kit-sys-space-100)' } as CSSProperties}>
      <Chip kind="filter">Unread</Chip>
      <Chip kind="filter" defaultSelected>
        Mine
      </Chip>
    </div>
  ),
};

export const FilterSelected: Story = {
  render: () => (
    <Chip kind="filter" defaultSelected iconStart={<Icon name="person" />}>
      Mine
    </Chip>
  ),
};

export const Assist: Story = {
  args: { kind: 'assist', onPress: fn(), iconStart: <Icon name="add" />, children: 'Add to list' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Add to list' }));
    await expect(args.kind === 'assist' ? args.onPress : undefined).toHaveBeenCalledTimes(1);
  },
};

export const LinkChip: Story = {
  name: 'Link',
  render: () => (
    <Chip kind="link" href="#guide" iconStart={<Icon name="menuBook" />} iconEnd={<Icon name="openInNew" />}>
      Guide, page 14
    </Chip>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Guide, page 14' })).toHaveAttribute('href', '#guide');
  },
};

export const Disabled: Story = {
  render: () => (
    <div className="kit-showcase__row">
      <Chip kind="filter" isDisabled>
        Unread
      </Chip>
      <Chip kind="assist" isDisabled>
        Add to list
      </Chip>
    </div>
  ),
};

/** Each state painted through its data-* hook. */
/** \`kind="status"\`: a non-interactive state, icon and word, in each status role. */
export const Status: Story = {
  render: () => (
    <div className="kit-showcase__row">
      <Chip kind="status" icon={<Icon name="info" />}>
        Draft
      </Chip>
      <Chip kind="status" status="success" icon={<Icon name="checkCircle" />}>
        Free on your dates
      </Chip>
      <Chip kind="status" status="warning" icon={<Icon name="warning" />}>
        Few left
      </Chip>
      <Chip kind="status" status="error" icon={<Icon name="error" />}>
        Unavailable
      </Chip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvas.getByText('Free on your dates').closest('.kit-chip')).toHaveAttribute('data-status', 'success');
  },
};

/** Tag chips drawn with a thin outline, by `--kit-comp-chip-status-outline` on their row. */
export const StatusOutline: Story = {
  render: () => (
    <div className="kit-showcase__row" style={{ '--kit-comp-chip-status-outline': 'var(--kit-sys-color-outline)' } as CSSProperties}>
      <Chip kind="status">Bakery</Chip>
      <Chip kind="status">Holiday</Chip>
      <Chip kind="status" status="projected">
        Next: Wed 9 Dec
      </Chip>
    </div>
  ),
};

/** \`status="projected"\`: upcoming dates that are planned but not yet real, by a dashed outline and the words. */
export const Projected: Story = {
  render: () => (
    <div className="kit-showcase__row">
      <Chip kind="status" status="projected">
        Next: Wed 9 Dec
      </Chip>
      <Chip kind="status" status="projected">
        Then: Wed 16 Dec
      </Chip>
    </div>
  ),
};

/** \`status="primary"\` and \`"tertiary"\`: tags that are not a state, in a brand role's container. */
export const Tags: Story = {
  render: () => (
    <div className="kit-showcase__row">
      <Chip kind="status" status="primary">
        Current
      </Chip>
      <Chip kind="status" status="tertiary">
        New
      </Chip>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('button')).toBeNull();
    await expect(canvas.getByText('Current').closest('.kit-chip')).toHaveAttribute('data-status', 'primary');
    await expect(canvas.getByText('New').closest('.kit-chip')).toHaveAttribute('data-status', 'tertiary');
  },
};

export const StateHooksMatrix: Story = {
  name: 'State hooks',
  render: () => (
    <StateHooks className="kit-chip" variants={['default']} hooks={['hovered', 'focus-visible', 'pressed', 'selected', 'disabled']}>
      {(state) => (
        <span className="kit-chip__container">
          <span className="kit-chip__label">{state}</span>
        </span>
      )}
    </StateHooks>
  ),
};
