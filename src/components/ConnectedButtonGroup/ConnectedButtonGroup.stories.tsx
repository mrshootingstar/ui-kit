import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { StateHooks } from '../../stories/StateHooks';
import { Icon } from '../../stories/icons';
import { ConnectedButtonGroup } from './ConnectedButtonGroup';

const docs = `
Segmented choices (React Aria \`ToggleButtonGroup\` and \`ToggleButton\`), single by default or several with \`selectionMode="multiple"\`. A chosen segment shows a check mark as well as its fill. Arrow keys move between segments.

**Equal segments:** \`segmentWidth="equal"\` lays short labels, such as weekday initials, in equal columns of at least 48px with tight padding, so seven fit one 390px phone row and choosing one never changes widths; a narrower row wraps into equal columns. As a flex item the group (or its labelled field) asks for the width of all its columns, never more than its row; the ask is a least inline size, not a flex basis, so beside a taller sibling or in a column flexbox the segments keep their own height. Give each short item its full name with \`aria-label\` ("Monday" for "M").

**Hugging segments:** \`segmentWidth="hug"\` keeps each segment as wide as its label and leaves the spare room empty at the row's end; a narrower row wraps whole segments. The chosen segment is wider by its check mark.

**Props:** \`label\` (required, the group's accessible name), \`showLabel\` (draws \`label\` above the group in label-large and names the group by \`aria-labelledby\` instead of \`aria-label\`), \`description\` (a hint under the group, tied by \`aria-describedby\`), \`isRequired\` (an asterisk after the drawn label, named by \`requiredLabel\`, default "required"; and \`aria-required\` on a single-choice group), \`isInvalid\` and \`error\` (the error state: label, error line and unchosen outlines in the error colour; \`error\` replaces the description under the group and is its description; a single-choice group is \`aria-invalid\`), \`selectionMode\` (\`single\` | \`multiple\`), \`orientation\`, \`selectedKeys\`, \`defaultSelectedKeys\`, \`onSelectionChange\`, \`disallowEmptySelection\`, \`isDisabled\`, \`className\`. Segments are \`ConnectedButtonGroup.Item\` (\`id\`, \`isDisabled\`, \`className\`).

**Classes:** \`kit-connected-button-group\`, \`kit-connected-button-group-field\` (the column around the group, drawn only with \`showLabel\`, \`description\` or the error state; \`className\` and \`ref\` stay on the group), \`kit-connected-button-group-field__label\`, \`kit-connected-button-group-field__description\`, \`kit-connected-button\`, \`kit-connected-button__check\`, \`kit-connected-button__label\`.

**State hooks:** field \`[data-disabled]\`, \`[data-invalid]\`; group \`[data-orientation]\`, \`[data-disabled]\`, \`[data-segment-width]\` (\`equal\`); segment \`[data-selected]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-connected-button-group-gap\`, \`--kit-comp-connected-button-group-error\`, \`--kit-comp-connected-button-group-container\`, \`--kit-comp-connected-button-group-label\`, \`--kit-comp-connected-button-group-outline\`, \`--kit-comp-connected-button-group-outline-width\`, \`--kit-comp-connected-button-group-selected-container\`, \`--kit-comp-connected-button-group-selected-label\`, \`--kit-comp-connected-button-group-selected-edge-color\` (the selected item's edge; default the outline, set it on a scope where the selected fill sits too close to its surface), \`--kit-comp-connected-button-group-disabled\`, \`--kit-comp-connected-button-group-shape\`, \`--kit-comp-connected-button-group-padding-inline\`, \`--kit-comp-connected-button-group-icon-gap\`, \`--kit-comp-connected-button-group-equal-padding-inline\` and \`-equal-icon-gap\` (tight spacing for \`segmentWidth="equal"\`), \`--kit-comp-connected-button-group-icon-size\`, \`--kit-comp-connected-button-group-label-*\`, \`--kit-comp-connected-button-group-field-gap\`, \`--kit-comp-connected-button-group-field-label\`, \`--kit-comp-connected-button-group-field-label-*\`, \`--kit-comp-connected-button-group-description\`, \`--kit-comp-connected-button-group-description-*\`. Shared: \`--kit-sys-target-min\`, \`--kit-sys-density-scale\`, \`--kit-sys-state-disabled-outline-style\`.
`;

const items = [
  <ConnectedButtonGroup.Item key="day" id="day">Day</ConnectedButtonGroup.Item>,
  <ConnectedButtonGroup.Item key="week" id="week">Week</ConnectedButtonGroup.Item>,
  <ConnectedButtonGroup.Item key="month" id="month">Month</ConnectedButtonGroup.Item>,
];

const meta = {
  title: 'Components/ConnectedButtonGroup',
  component: ConnectedButtonGroup,
  tags: ['autodocs'],
  args: { label: 'Period', children: items, onSelectionChange: fn() },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof ConnectedButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  args: { defaultSelectedKeys: ['week'], disallowEmptySelection: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Month' }));
    await expect(args.onSelectionChange).toHaveBeenCalledWith(new Set(['month']));
    await expect(canvas.getByRole('radio', { name: 'Month' })).toBeChecked();
  },
};

export const Multiple: Story = {
  args: {
    label: 'Days',
    selectionMode: 'multiple',
    defaultSelectedKeys: ['mon', 'wed'],
    children: ['mon', 'tue', 'wed', 'thu', 'fri'].map((day) => (
      <ConnectedButtonGroup.Item key={day} id={day}>
        {day.charAt(0).toUpperCase() + day.slice(1)}
      </ConnectedButtonGroup.Item>
    )),
  },
  play: async ({ canvasElement }) => {
    const tuesday = within(canvasElement).getByRole('button', { name: 'Tue' });
    await userEvent.click(tuesday);
    await expect(tuesday).toHaveAttribute('aria-pressed', 'true');
  },
};

/** The label drawn above the group names it; the hint under it is its description. */
export const WithLabelAndDescription: Story = {
  args: {
    label: 'Theme',
    showLabel: true,
    description: 'System follows your device.',
    defaultSelectedKeys: ['system'],
    disallowEmptySelection: true,
    children: [
      <ConnectedButtonGroup.Item key="light" id="light">Light</ConnectedButtonGroup.Item>,
      <ConnectedButtonGroup.Item key="dark" id="dark">Dark</ConnectedButtonGroup.Item>,
      <ConnectedButtonGroup.Item key="system" id="system">System</ConnectedButtonGroup.Item>,
    ],
  },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('radiogroup', { name: 'Theme' });
    await expect(group).toHaveAttribute('aria-labelledby');
    await expect(group).toHaveAccessibleDescription('System follows your device.');
  },
};

/** A required choice with no default: the asterisk names "required"; after a failed submit, \`error\` replaces the hint. */
export const RequiredWithError: Story = {
  args: {
    label: 'Who can see this',
    showLabel: true,
    isRequired: true,
    orientation: 'vertical',
    description: 'You can change it later.',
    error: 'Choose one.',
    children: [
      <ConnectedButtonGroup.Item key="me" id="me">Only me</ConnectedButtonGroup.Item>,
      <ConnectedButtonGroup.Item key="friends" id="friends">Friends</ConnectedButtonGroup.Item>,
      <ConnectedButtonGroup.Item key="everyone" id="everyone">Everyone</ConnectedButtonGroup.Item>,
    ],
  },
  play: async ({ canvasElement }) => {
    const group = within(canvasElement).getByRole('radiogroup', { name: 'Who can see this required' });
    await expect(group).toHaveAttribute('aria-required', 'true');
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(group).toHaveAccessibleDescription('Choose one.');
  },
};

/** Stacked segments for a narrow column; Up and Down move between them. */
/** Seven weekday initials in one phone row: equal columns of at least 48px, each named in full. */
export const WeekdaysEqual: Story = {
  args: { label: 'Days', showLabel: true, selectionMode: 'multiple', segmentWidth: 'equal', defaultSelectedKeys: ['mon', 'wed', 'sat'] },
  render: (args) => (
    <ConnectedButtonGroup {...args}>
      {[
        ['mon', 'M', 'Monday'],
        ['tue', 'T', 'Tuesday'],
        ['wed', 'W', 'Wednesday'],
        ['thu', 'T', 'Thursday'],
        ['fri', 'F', 'Friday'],
        ['sat', 'S', 'Saturday'],
        ['sun', 'S', 'Sunday'],
      ].map(([id, initial, name]) => (
        <ConnectedButtonGroup.Item key={id} id={id!} aria-label={name}>
          {initial}
        </ConnectedButtonGroup.Item>
      ))}
    </ConnectedButtonGroup>
  ),
};

/** Seven sort choices, each as wide as its label, the spare room left at the row's end. */
export const Hug: Story = {
  args: { label: 'Sort by', showLabel: true, segmentWidth: 'hug', defaultSelectedKeys: ['newest'] },
  render: (args) => (
    <ConnectedButtonGroup {...args}>
      {['Newest', 'Oldest', 'Name', 'Size', 'Type', 'Most used', 'Unused'].map((name) => (
        <ConnectedButtonGroup.Item key={name} id={name.toLowerCase()}>
          {name}
        </ConnectedButtonGroup.Item>
      ))}
    </ConnectedButtonGroup>
  ),
};

/** Equal segments as a flex item beside other content: the group asks for all its columns, wrapping only when the row is narrower. */
export const EqualInFlexRow: Story = {
  args: { label: 'Days', showLabel: true, selectionMode: 'multiple', segmentWidth: 'equal', defaultSelectedKeys: ['mon'] },
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'end' }}>
      <span>Repeat on</span>
      {WeekdaysEqual.render!(args, {} as never)}
      <span>every week</span>
    </div>
  ),
};

/**
 * Equal segments beside a taller sibling and inside column flexboxes (#198): the segments keep their own height, never
 * the row's or the column's. The first row ends-aligns a labelled group beside a 120px block; then a labelled and a
 * bare group sit in 400px-tall column flexboxes.
 */
export const EqualBesideTallerSibling: Story = {
  args: { label: 'Mode', showLabel: true, segmentWidth: 'equal', defaultSelectedKeys: ['day'] },
  render: (args) => {
    const segments = [
      ['day', 'Day'],
      ['week', 'Week'],
      ['month', 'Month'],
      ['year', 'Year'],
      ['all', 'All'],
    ].map(([id, name]) => (
      <ConnectedButtonGroup.Item key={id} id={id!}>
        {name}
      </ConnectedButtonGroup.Item>
    ));
    return (
      <div className="kit-showcase__stack">
        <div data-proof="row" style={{ display: 'flex', alignItems: 'end', gap: 8 }}>
          <div style={{ blockSize: 120 }}>Tall sibling</div>
          <ConnectedButtonGroup {...args}>{segments}</ConnectedButtonGroup>
        </div>
        <div data-proof="column-field" style={{ display: 'flex', flexDirection: 'column', blockSize: 400 }}>
          <ConnectedButtonGroup {...args} label="Range">
            {segments}
          </ConnectedButtonGroup>
        </div>
        <div data-proof="column-bare" style={{ display: 'flex', flexDirection: 'column', blockSize: 400 }}>
          <ConnectedButtonGroup {...args} showLabel={false} label="Span">
            {segments}
          </ConnectedButtonGroup>
        </div>
      </div>
    );
  },
};

export const Vertical: Story = { args: { orientation: 'vertical', defaultSelectedKeys: ['week'] } };

export const Disabled: Story = { args: { isDisabled: true, defaultSelectedKeys: ['day'] } };

/** Disabled on the highest surface tier: the segments and label fade, the description, often the reason, stays readable. */
export const DisabledWithDescription: Story = {
  args: { isDisabled: true, showLabel: true, description: 'Booking closes 48 hours before the session.', defaultSelectedKeys: ['day'] },
  decorators: [(Story) => <div className="kit-showcase__tinted"><Story /></div>],
};

/** Each state painted through its data-* hook. */
export const StateHooksMatrix: Story = {
  name: 'State hooks',
  render: () => (
    <StateHooks className="kit-connected-button" variants={['default']} hooks={['hovered', 'focus-visible', 'pressed', 'selected', 'disabled']}>
      {(state) => (
        <>
          {state === 'selected' && <Icon name="check" className="kit-connected-button__check" />}
          <span className="kit-connected-button__label">{state}</span>
        </>
      )}
    </StateHooks>
  ),
};
