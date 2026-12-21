import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { TextField } from '../TextField';
import { Icon } from '../../stories/icons';
import { SelectableList } from './SelectableList';

const docs = `
A semantic list (\`ul\`) whose rows are chosen by their own checkbox and open in place to show more, several at once if \`allowsMultipleExpanded\` is set. It is built from React Aria parts: a \`Checkbox\` per row for choosing, and a \`DisclosureGroup\` with a \`Disclosure\` per row for opening. A grid row (\`GridList\`) was not used: its rows take arrow keys and typeahead for themselves, which fights the fields an open panel holds, and its rows cannot open in place.

Each row has three kinds of target, side by side and never nested: the checkbox at the start (a full target square, its box on the list's content inset), the summary's own buttons, and the open control (\`aria-expanded\`, \`aria-controls\`), which covers the rest of the row under the summary and ends in a chevron. A press on the summary's text opens the row; a press on a button in it does only what that button does. Both the checkbox and the open control are named by the row's \`textValue\`. The panel (a group named by the row) comes right after the open control in the Tab order and lines up with the summary.

A chosen row takes the chosen fill and ink and its checkbox's mark, so chosen differs from not chosen by more than colour; an open row that is not chosen takes the low container tier.

**Rows that can't be chosen:** \`isDisabled\` on an Item turns off its checkbox (a closed account); on the list it turns off every checkbox (while the choice is being sent). The checkbox is disabled for pointer, keyboard and assistive technology, and takes the kit's dashed disabled edge, unfilled, in an opaque colour that keeps 3:1 against the row (a chosen one keeps its mark, both drawn in the chosen row's ink); the open control and the summary's and panel's own buttons keep working. The list's \`isDisabled\` wins over an Item's \`false\`.

**Rows with nothing to open:** an Item without a direct \`SelectableList.Panel\` child has no open control (no button, no chevron) and its summary takes the rest of the row. If the panel sits inside a fragment or your own component, set \`isExpandable\` on the Item; it overrides what the children suggest. A row that doesn't open never shows open or carries \`[data-expanded]\`, even while its \`id\` is in \`expandedKeys\` (as when a row's panel goes away while it is open), and a Panel in it renders nothing; the open look returns if the row gains a panel while its \`id\` is still there. The row stays the same element as its panel comes and goes, so its checkbox keeps focus. A panel that arrives later in a closed row (one shown only while the row is chosen) is hidden like any closed panel (\`hidden="until-found"\`, so find-in-page still reaches it and opens the row), however late it mounts.

**SelectableList props:** \`label\` (required), \`selectionMode\` (\`'multiple'\`, the default and only mode), \`selectedKeys\` (\`readonly string[]\`, controlled), \`defaultSelectedKeys\`, \`onSelectionChange\` (\`(keys: string[]) => void\`, in the order chosen), \`expandedKeys\` (\`readonly string[]\`, controlled), \`defaultExpandedKeys\`, \`onExpandedChange\` (\`(keys: string[]) => void\`), \`allowsMultipleExpanded\` (default \`false\`), \`isDisabled\` (default \`false\`: every checkbox off), \`openIndicator\` (\`'down'\`, the default, or \`'end'\`: a closed row's chevron points to the row's end, left in right-to-left text, and turns to point down while the row is open), \`children\`, \`className\`, \`ref\`.

**SelectableList.Item props:** \`id\` (required), \`textValue\` (required: names the checkbox and the open control), \`isDisabled\` (default \`false\`: this row's checkbox off), \`isExpandable\` (default: whether a direct \`SelectableList.Panel\` child is present), \`children\` (a \`SelectableList.Summary\`, then a \`SelectableList.Panel\` if the row opens), \`className\`, \`ref\`.

**SelectableList.Summary props:** \`children\` (required), \`className\`. **SelectableList.Panel props:** \`children\` (required), \`className\`.

**Classes:** \`kit-selectable-list\`, \`kit-selectable-list__list\` (also \`kit-list\`), \`kit-selectable-list-item\` (also \`kit-list-item\`), \`kit-selectable-list-item__disclosure\`, \`kit-selectable-list-item__check\` (also \`kit-checkbox\`, with \`kit-checkbox__box\` and \`kit-checkbox__mark\`), \`kit-selectable-list-item__summary\`, \`kit-selectable-list-item__trigger\`, \`kit-selectable-list-item__chevron\`, \`kit-selectable-list-item__panel\`.

**State hooks:** list \`[data-open-indicator]\` (\`end\`); item \`[data-selected]\`, \`[data-disabled]\` (its checkbox is off), \`[data-expandable]\` (it has an open control); disclosure and panel \`[data-expanded]\` (rows that open only), disclosure \`[data-focus-visible-within]\`; checkbox \`[data-selected]\`, \`[data-disabled]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`; open control \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`.

**Custom properties:** \`--kit-comp-selectable-list-selected-container\`, \`--kit-comp-selectable-list-selected-label\`, \`--kit-comp-selectable-list-expanded-container\`, \`--kit-comp-selectable-list-chevron\`, \`--kit-comp-selectable-list-disabled-box\`, \`--kit-comp-selectable-list-panel-padding-block\`; rows share the List tokens (\`--kit-comp-list-*\`, the start inset \`--kit-comp-list-item-content-inset\` included) and the checkbox the Checkbox tokens (\`--kit-comp-checkbox-*\`).
`;

const meta = {
  title: 'Components/SelectableList',
  component: SelectableList,
  tags: ['autodocs'],
  args: { label: 'Destinations', children: null },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<typeof SelectableList>;

export default meta;
type Story = StoryObj<typeof meta>;

type RowProps = { id: string; name: string; count: string; problem?: string; isDisabled?: boolean };

function Row({ id, name, count, problem, isDisabled }: RowProps) {
  return (
    <SelectableList.Item id={id} textValue={name} isDisabled={isDisabled}>
      <SelectableList.Summary>
        <span className="kit-showcase__stack">
          <strong>{name}</strong>
          <span>{count}</span>
          {problem ? (
            <span className="kit-showcase__row">
              <Badge label={problem} status="warning" icon={<Icon name="warning" />} />
              <Button variant="text">Fix</Button>
            </span>
          ) : (
            <Badge label="Ready" status="success" icon={<Icon name="checkCircle" />} />
          )}
        </span>
      </SelectableList.Summary>
      <SelectableList.Panel>
        <span className="kit-showcase__stack">
          <TextField label={`${name} title`} defaultValue="Placeholder title" />
          <span className="kit-showcase__row">
            <Button variant="tonal">Preview</Button>
            <Button variant="text">Reset</Button>
          </span>
        </span>
      </SelectableList.Panel>
    </SelectableList.Item>
  );
}

const rows = (
  <>
    <Row id="first" name="First board" count="3 items" />
    <Row id="second" name="Second board" count="1 item" problem="Needs a title" />
    <Row id="third" name="Third board" count="No items" />
  </>
);

export const Destinations: Story = {
  render: (args) => (
    <SelectableList {...args} defaultSelectedKeys={['first', 'second']} defaultExpandedKeys={['first', 'second']} allowsMultipleExpanded>
      {rows}
    </SelectableList>
  ),
};

export const Closed: Story = {
  render: (args) => <SelectableList {...args}>{rows}</SelectableList>,
};

/** `openIndicator="end"`: closed rows' chevrons point to the row's end (left in right-to-left text); the open row's points down. */
export const OpenIndicatorEnd: Story = {
  render: (args) => (
    <SelectableList {...args} openIndicator="end" defaultExpandedKeys={['first']}>
      {rows}
    </SelectableList>
  ),
};

export const OneOpenAtATime: Story = {
  render: (args) => (
    <SelectableList {...args} defaultExpandedKeys={['third']}>
      {rows}
    </SelectableList>
  ),
};

function Controlled({ label }: { label: string }) {
  const [chosen, setChosen] = useState<string[]>(['third']);
  const [open, setOpen] = useState<string[]>(['third']);
  return (
    <div className="kit-showcase__stack">
      <SelectableList label={label} selectedKeys={chosen} onSelectionChange={setChosen} expandedKeys={open} onExpandedChange={setOpen} allowsMultipleExpanded>
        {rows}
      </SelectableList>
      <p>
        Chosen: {chosen.join(', ') || 'none'}. Open: {open.join(', ') || 'none'}.
      </p>
    </div>
  );
}

export const ControlledRows: Story = {
  render: (args) => <Controlled label={args.label} />,
};

export const Disabled: Story = {
  render: (args) => (
    <SelectableList {...args} defaultSelectedKeys={['first', 'second']} defaultExpandedKeys={['second']}>
      <Row id="first" name="First board" count="Account closed" isDisabled />
      <Row id="second" name="Second board" count="Account closed" problem="Needs a title" isDisabled />
      <Row id="third" name="Third board" count="Account closed" isDisabled />
      <Row id="fourth" name="Fourth board" count="2 items" />
    </SelectableList>
  ),
};

export const WholeListDisabled: Story = {
  render: (args) => (
    <SelectableList {...args} isDisabled defaultSelectedKeys={['first']}>
      {rows}
    </SelectableList>
  ),
};

function Plain({ id, name, count }: { id: string; name: string; count: string }) {
  return (
    <SelectableList.Item id={id} textValue={name}>
      <SelectableList.Summary>
        <span className="kit-showcase__stack">
          <strong>{name}</strong>
          <span>{count}</span>
        </span>
      </SelectableList.Summary>
    </SelectableList.Item>
  );
}

export const WithoutPanel: Story = {
  render: (args) => (
    <SelectableList {...args} defaultSelectedKeys={['first']} defaultExpandedKeys={['second']}>
      <Row id="first" name="First board" count="3 items" />
      <Plain id="second" name="Second board" count="Nothing to set" />
      <Plain id="third" name="Third board" count="Nothing to set" />
    </SelectableList>
  ),
};

function PanelWhileChosen({ label, openAtFirst }: { label: string; openAtFirst: string[] }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [open, setOpen] = useState<string[]>(openAtFirst);
  return (
    <SelectableList label={label} selectedKeys={chosen} onSelectionChange={setChosen} expandedKeys={open} onExpandedChange={setOpen} allowsMultipleExpanded>
      {[
        ['first', 'First board'],
        ['second', 'Second board'],
      ].map(([id, name]) => (
        <SelectableList.Item key={id} id={id!} textValue={name!}>
          <SelectableList.Summary>
            <strong>{name}</strong>
          </SelectableList.Summary>
          {chosen.includes(id!) && (
            <SelectableList.Panel>
              <TextField label={`${name} title`} defaultValue="Placeholder title" />
            </SelectableList.Panel>
          )}
        </SelectableList.Item>
      ))}
    </SelectableList>
  );
}

/** A row has settings only while chosen; its id stays in `expandedKeys`, so choosing it shows them open. */
export const SettingsWhileChosen: Story = {
  render: (args) => <PanelWhileChosen label={args.label} openAtFirst={['first', 'second']} />,
};

/** The same rows, with `expandedKeys` empty at first: choosing a row adds its settings closed, out of sight and taking no room, until the row is opened. */
export const SettingsWhileChosenClosed: Story = {
  render: (args) => <PanelWhileChosen label={args.label} openAtFirst={[]} />,
};
