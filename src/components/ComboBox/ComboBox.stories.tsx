import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type ReactNode } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ComboBox, type ComboBoxProps } from './ComboBox';

type Labelled = Extract<ComboBoxProps, { label: ReactNode }>;

const docs = `
A filled text field with a list of suggestions (React Aria \`ComboBox\`, \`Popover\` and \`ListBox\`), drawn like TextField and Select. Typing filters the list, arrow keys move through it, Enter picks and Escape closes; on blur the field shows the chosen item's text again unless \`allowsCustomValue\` keeps what was typed. The chosen item shows a check mark as well as its fill. The list portals into the nearest theme boundary.

**Props:** \`label\`, \`aria-label\` or \`aria-labelledby\` (one is required), \`description\`, \`error\` (replaces the description and marks the field invalid), \`placeholder\`, \`inputValue\`, \`defaultInputValue\`, \`onInputChange(text)\`, \`selectedKey\`, \`defaultSelectedKey\`, \`onSelectionChange(id | null)\`, \`allowsCustomValue\`, \`filter\` (\`contains\`, the default, or \`none\` for results the caller filters, such as a remote search), \`isLoading\`, \`loadingText\` (default "Loading…"), \`emptyText\` (default "No results"), \`disabledKeys\`, \`isDisabled\`, \`isReadOnly\`, \`isRequired\`, \`isInvalid\`, \`name\`, \`id\`, \`autoFocus\`, \`autoCapitalize\`, \`autoCorrect\`, \`spellCheck\`, \`requiredLabel\`, \`openLabel\` (the open button's name, default "Show suggestions"), \`className\`. Parts: \`ComboBox.Item\` (\`id\`, \`textValue\`, \`isDisabled\`, \`className\`; children may be rich content, then give \`textValue\`) and \`ComboBox.Section\` (\`title\` or \`aria-label\`, \`id\`, \`className\`). A "Create …" item for pick-or-create is caller content.

**Classes:** \`kit-combo-box\`, \`kit-combo-box__frame\`, \`kit-combo-box__container\`, \`kit-combo-box__label\`, \`kit-combo-box__required\`, \`kit-combo-box__row\`, \`kit-combo-box__input\`, \`kit-combo-box__trigger\`, \`kit-combo-box__chevron\`, \`kit-combo-box__description\`, \`kit-combo-box__error\`, \`kit-combo-box__popover\`, \`kit-combo-box__list\`, \`kit-combo-box__section\`, \`kit-combo-box__header\`, \`kit-combo-box__item\`, \`kit-combo-box__item-label\`, \`kit-combo-box__check\`, \`kit-combo-box__empty\`, \`kit-combo-box__status\` (a visually hidden \`role="status"\` region, always mounted, that announces \`loadingText\` while loading and \`emptyText\` when the open list is empty); shared \`kit-field__*\`, \`kit-spinner\`.

**State hooks:** root \`[data-open]\`, \`[data-loading]\`, \`[data-focused]\`, \`[data-invalid]\`, \`[data-disabled]\`, \`[data-readonly]\`, \`[data-required]\`; trigger \`[data-hovered]\`, \`[data-pressed]\`; item \`[data-selected]\`, \`[data-focused]\`, \`[data-focus-visible]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-combo-box-gap\`, \`--kit-comp-combo-box-header-label\`, \`--kit-comp-combo-box-header-padding-block\`, \`--kit-comp-combo-box-header-*\` (type), \`--kit-comp-combo-box-divider\`, \`--kit-comp-combo-box-divider-width\`, \`--kit-comp-combo-box-empty-label\`; the list from \`--kit-comp-select-menu-*\` and \`--kit-comp-select-item-*\`, the field from \`--kit-comp-text-field-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const fruits = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Lemon', 'Mango', 'Pear', 'Plum'];

const meta = {
  title: 'Components/ComboBox',
  component: ComboBox,
  tags: ['autodocs'],
  args: {
    label: 'Fruit',
    onSelectionChange: fn(),
    children: fruits.map((name) => (
      <ComboBox.Item key={name} id={name.toLowerCase()}>
        {name}
      </ComboBox.Item>
    )),
  },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { placeholder: 'Type a fruit' },
  play: async ({ canvasElement, args }) => {
    await userEvent.type(within(canvasElement).getByRole('combobox', { name: /Fruit/ }), 'ma');
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('option', { name: 'Mango' }));
    await expect(args.onSelectionChange).toHaveBeenCalledWith('mango');
  },
};

/** \`menuTrigger="focus"\`: the list shows as soon as the field gets focus, before anything is typed. */
export const OpenOnFocus: Story = {
  args: { menuTrigger: 'focus', allowsCustomValue: true },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('combobox', { name: /Fruit/ }));
    await expect(await within(canvasElement.ownerDocument.body).findByRole('listbox')).toBeInTheDocument();
  },
};

export const WithValue: Story = { args: { defaultSelectedKey: 'pear' } };

export const WithDescription: Story = { args: { description: 'Start typing to see suggestions.' } };

export const Invalid: Story = { args: { description: 'Start typing to see suggestions.', error: 'Choose a fruit from the list.' } };

export const Required: Story = { args: { isRequired: true } };

export const Disabled: Story = { args: { isDisabled: true, defaultSelectedKey: 'plum' } };

export const DisabledItem: Story = { args: { disabledKeys: ['banana'] } };

/** Sections with titles keep groups apart, such as saved entries and directory results. */
export const Sections: Story = {
  args: {
    label: 'Name',
    children: [
      <ComboBox.Section key="saved" title="Saved">
        <ComboBox.Item id="alex">Alex Example</ComboBox.Item>
        <ComboBox.Item id="sam">Sam Sample</ComboBox.Item>
      </ComboBox.Section>,
      <ComboBox.Section key="directory" title="From the directory">
        <ComboBox.Item id="robin">Robin Placeholder</ComboBox.Item>
        <ComboBox.Item id="kim">Kim Test</ComboBox.Item>
      </ComboBox.Section>,
    ],
  },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Show suggestions/ }));
    await expect(await within(canvasElement.ownerDocument.body).findByRole('group', { name: 'Saved' })).toBeInTheDocument();
  },
};

/** Items take rich content; \`textValue\` gives the text for filtering and the field. */
export const RichItems: Story = {
  args: {
    label: 'Person',
    children: [
      <ComboBox.Item key="a" id="a" textValue="Alex Example">
        <span>Alex Example</span> <small>Design</small>
      </ComboBox.Item>,
      <ComboBox.Item key="b" id="b" textValue="Sam Sample">
        <span>Sam Sample</span> <small>Support</small>
      </ComboBox.Item>,
    ],
  },
};

function PickOrCreate() {
  const [text, setText] = useState('');
  const matches = fruits.filter((name) => name.toLowerCase().includes(text.toLowerCase()));
  const exact = fruits.some((name) => name.toLowerCase() === text.trim().toLowerCase());
  return (
    <ComboBox label="Tag" allowsCustomValue filter="none" inputValue={text} onInputChange={setText}>
      {[
        ...matches.map((name) => (
          <ComboBox.Item key={name} id={name}>
            {name}
          </ComboBox.Item>
        )),
        ...(text.trim() && !exact
          ? [
              <ComboBox.Item key="create" id="create" textValue={text}>
                Create “{text}”
              </ComboBox.Item>,
            ]
          : []),
      ]}
    </ComboBox>
  );
}

/** \`allowsCustomValue\`: typed text stays; the trailing "Create …" item is caller content. */
export const CustomValue: Story = {
  render: () => <PickOrCreate />,
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('combobox', { name: /Tag/ }), 'Kiwi');
    await expect(await within(canvasElement.ownerDocument.body).findByRole('option', { name: 'Create “Kiwi”' })).toBeInTheDocument();
  },
};

const places = ['North Harbour', 'North Hill', 'Northfield', 'South Park', 'East Market', 'West Gate'];

function RemoteSearch() {
  const [text, setText] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setLoading] = useState(false);
  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(() => {
      setResults(places.filter((place) => place.toLowerCase().includes(text.toLowerCase())));
      setLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [text]);
  const search = (value: string) => {
    setText(value);
    setLoading(Boolean(value));
    if (!value) setResults([]);
  };
  return (
    <ComboBox label="Place" filter="none" inputValue={text} onInputChange={search} isLoading={isLoading} emptyText="No places found">
      {results.map((place) => (
        <ComboBox.Item key={place} id={place}>
          {place}
        </ComboBox.Item>
      ))}
    </ComboBox>
  );
}

/** Results from a slow source: the caller filters (\`filter="none"\`) and sets \`isLoading\` while it waits. */
export const Async: Story = {
  render: () => <RemoteSearch />,
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('combobox', { name: /Place/ }), 'north');
    await expect(await within(canvasElement.ownerDocument.body).findByRole('option', { name: 'North Hill' }, { timeout: 3000 })).toBeInTheDocument();
  },
};

export const Loading: Story = { args: { label: 'Place', isLoading: true, filter: 'none', children: [] } };

export const Empty: Story = {
  args: { emptyText: 'No fruit matches' },
  play: async ({ canvasElement }) => {
    await userEvent.type(within(canvasElement).getByRole('combobox', { name: /Fruit/ }), 'xyz');
    await expect((await within(canvasElement.ownerDocument.body).findAllByText('No fruit matches')).length).toBeGreaterThan(0);
  },
};
