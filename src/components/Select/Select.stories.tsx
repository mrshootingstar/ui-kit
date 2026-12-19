import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { useState } from 'react';
import { nativeSelectSnippet } from '../../stories/nativeSelectSnippet';
import { Select, type SelectListProps } from './Select';

const docs = `
A filled field that opens a list of options (React Aria \`Select\`, \`Popover\` and \`ListBox\`). The chosen option shows a check mark as well as its fill. The list portals into the nearest theme boundary.

**Native mode:** \`native\` (or the separate \`NativeSelect\` export, with \`NativeSelect.Option\`) puts a real \`<select>\` of \`Select.Option\`s (\`value\`, \`isDisabled\`, \`lang\`, text children) in the same filled field and chevron, so phones open their own picker; a press anywhere on the field opens it (\`showPicker()\` where the platform allows). It takes \`label\`, \`aria-label\` or \`aria-labelledby\`, \`value\`, \`defaultValue\`, \`onChange(value)\`, \`description\`, \`error\`, \`isDisabled\`, \`isRequired\`, \`isInvalid\`, \`name\`, \`id\`, \`requiredLabel\`, \`className\`. The open list uses the system canvas colours. \`Select\` carries both forms, so a bundle that uses it also carries the listbox and popover; import \`NativeSelect\` when only the native form is needed.

**Props (listbox form):** \`label\` (required), \`description\`, \`error\`, \`placeholder\`, \`requiredLabel\`, \`className\`, \`selectedKey\`, \`isOpen\`, \`defaultOpen\`, \`onOpenChange\`, \`defaultSelectedKey\`, \`onSelectionChange\`, \`isRequired\`, \`isDisabled\`, \`disabledKeys\`, \`name\`. Options are \`Select.Item\` (\`id\`, \`textValue\`, \`isDisabled\`, \`className\`).

**Classes:** \`kit-select\`, \`kit-select__container\`, \`kit-select__label\`, \`kit-select__required\`, \`kit-select__trigger\`, \`kit-select__native\`, \`kit-select__value\`, \`kit-select__chevron\`, \`kit-select__description\`, \`kit-select__error\`, \`kit-select__popover\`, \`kit-select__list\`, \`kit-select__item\`, \`kit-select__item-label\`, \`kit-select__check\`; shared \`kit-field__*\`.

**State hooks:** root \`[data-native]\` (native mode), \`[data-open]\` (listbox form), \`[data-invalid]\`, \`[data-disabled]\`, \`[data-required]\`; value \`[data-placeholder]\`; item \`[data-selected]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`.

**Custom properties:** \`--kit-comp-select-gap\`, \`--kit-comp-select-menu-container\`, \`--kit-comp-select-menu-label\`, \`--kit-comp-select-menu-shape\` (aliases \`--kit-sys-shape-field\`, the field corner; set that to \`var(--kit-sys-shape-bar)\` for square fields), \`--kit-comp-select-menu-elevation\`, \`--kit-comp-select-menu-padding-block\`, \`--kit-comp-select-menu-max-height\`, \`--kit-comp-select-item-padding-inline\`, \`--kit-comp-select-item-selected-container\`, \`--kit-comp-select-item-selected-label\`, \`--kit-comp-select-item-label-*\`; the field look from \`--kit-comp-text-field-*\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const plainHtml = `

**Plain HTML:** a picker built without React reproduces native mode with this structure; the kit's CSS styles it the same way. Put \`data-disabled="true"\`, \`data-invalid="true"\` or \`data-required="true"\` on the root for those states.

\`\`\`html
${nativeSelectSnippet}
\`\`\`
`;

const meta = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  args: {
    label: 'Size',
    onSelectionChange: fn(),
    children: [
      <Select.Item key="s" id="s">Small</Select.Item>,
      <Select.Item key="m" id="m">Medium</Select.Item>,
      <Select.Item key="l" id="l">Large</Select.Item>,
    ],
  },
  parameters: { docs: { description: { component: docs + plainHtml } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<SelectListProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { placeholder: 'Choose a size' },
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: /Size/ }));
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(await body.findByRole('option', { name: 'Large' }));
    await expect(args.onSelectionChange).toHaveBeenCalledWith('l');
  },
};

export const WithValue: Story = { args: { defaultSelectedKey: 'm' } };

export const Open: Story = {
  args: { defaultSelectedKey: 'm', defaultOpen: true },
  play: async ({ canvasElement }) => {
    const option = await within(canvasElement.ownerDocument.body).findByRole('option', { name: 'Medium' });
    await expect(option).toHaveAttribute('aria-selected', 'true');
  },
};

export const WithDescription: Story = { args: { description: 'Used for new items.' } };

export const Invalid: Story = { args: { error: 'Choose a size.' } };

export const Required: Story = { args: { isRequired: true } };

export const Disabled: Story = { args: { isDisabled: true, defaultSelectedKey: 's' } };

function Languages({ isDisabled, error }: { isDisabled?: boolean; error?: string }) {
  const [value, setValue] = useState('ts');
  return (
    <Select native label="Language" value={value} onChange={setValue} isDisabled={isDisabled} error={error} description="Used for highlighting.">
      <Select.Option value="ts">TypeScript</Select.Option>
      <Select.Option value="py">Python</Select.Option>
      <Select.Option value="rs" isDisabled>
        Rust
      </Select.Option>
    </Select>
  );
}

/** \`native\`: a real \`<select>\` in the filled field, so phones open the platform's own picker. */
export const Native: Story = {
  render: () => <Languages />,
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox', { name: 'Language' });
    await expect(select.tagName.toLowerCase()).toBe('select');
    await userEvent.selectOptions(select, 'py');
    await expect(select).toHaveValue('py');
  },
};

export const NativeInvalid: Story = { render: () => <Languages error="Choose a supported language." /> };

export const NativeDisabled: Story = { render: () => <Languages isDisabled /> };

export const NativeOutsideLabel: Story = {
  render: () => (
    <div>
      <h3 id="native-outside">Code block language</h3>
      <Select native aria-labelledby="native-outside" defaultValue="py">
        <Select.Option value="ts">TypeScript</Select.Option>
        <Select.Option value="py">Python</Select.Option>
      </Select>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('combobox', { name: 'Code block language' })).toHaveValue('py');
  },
};

/** The documented plain-HTML structure, rendered as markup: it must look like \`Native\`. */
export const NativePlainHtml: Story = {
  render: () => <div dangerouslySetInnerHTML={{ __html: nativeSelectSnippet }} />,
};
