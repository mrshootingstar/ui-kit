import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import type { ReactNode } from 'react';
import { TextArea, type TextAreaProps } from './TextArea';

/** The stories use the visible-label form; OutsideLabel shows the other two. */
type Labelled = Extract<TextAreaProps, { label: ReactNode }>;

const docs = `
A filled, multi-line text field. It shares the TextField look and its tokens.

**Props:** \`label\`, or \`aria-labelledby\` or \`aria-label\` when the label sits outside the field (no label is drawn inside the container then; one of the three is required), \`description\`, \`error\`, \`placeholder\`, \`rows\` (default 3; with \`autoGrow\`, the fewest lines), \`autoGrow\` (grow with the text, or with the placeholder while empty, instead of scrolling; no resize grip), \`maxRows\` (with \`autoGrow\`, the most lines before it scrolls), \`requiredLabel\`, \`autoCapitalize\`, \`autoCorrect\`, \`spellCheck\` (forwarded to the native control, for code and name entry), \`className\`, \`value\`, \`defaultValue\`, \`onChange\`, \`isRequired\`, \`isDisabled\`, \`isInvalid\`, \`validate\`, \`name\`.

**Classes:** \`kit-text-area\`, \`kit-text-area__container\`, \`kit-text-area__label\`, \`kit-text-area__required\`, \`kit-text-area__input\`, \`kit-text-area__grow\` and \`kit-text-area__mirror\` (with \`autoGrow\`), \`kit-text-area__description\`, \`kit-text-area__error\`; shared field classes \`kit-field\`, \`kit-field__container\`, \`kit-field__label\`, \`kit-field__required\`, \`kit-field__description\`, \`kit-field__error\`.

**State hooks:** on the root \`[data-invalid]\`, \`[data-disabled]\`, \`[data-readonly]\`, \`[data-required]\`; on the text area \`[data-focused]\`, \`[data-focus-visible]\`, \`[data-hovered]\`.

**Custom properties:** the TextField set, \`--kit-comp-text-field-*\`. Shared: \`--kit-sys-target-min\`, \`--kit-sys-density-scale\`, \`--kit-sys-focus-*\`, \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/TextArea',
  component: TextArea,
  tags: ['autodocs'],
  args: { label: 'Note', onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    const area = within(canvasElement).getByRole('textbox', { name: 'Note' });
    await userEvent.type(area, 'First line{Enter}Second line');
    await expect(args.onChange).toHaveBeenLastCalledWith('First line\nSecond line');
  },
};

export const WithValue: Story = { args: { defaultValue: 'A short paragraph of sample text that spans more than one line when the field is narrow.' } };

export const WithDescription: Story = { args: { description: 'Only you can see this note.' } };

export const Invalid: Story = {
  args: { defaultValue: 'x', error: 'Write at least ten characters.' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  },
};

export const Required: Story = { args: { isRequired: true } };

export const Disabled: Story = { args: { isDisabled: true, defaultValue: 'Locked note' } };

export const ReadOnly: Story = { args: { isReadOnly: true, defaultValue: 'Read-only note' } };

export const Rows: Story = { args: { rows: 6, label: 'Longer note' } };

export const AutoGrow: Story = {
  args: {
    label: 'Note',
    rows: 2,
    autoGrow: true,
    placeholder: 'Anything the next person should know: where the key is, which plants need shade, and what to do if the soil is dry.',
  },
};

export const AutoGrowCapped: Story = {
  args: {
    label: 'Note',
    rows: 2,
    maxRows: 4,
    autoGrow: true,
    defaultValue: 'Line one\nLine two\nLine three\nLine four\nLine five\nLine six',
  },
};

export const OutsideLabel: Story = {
  render: () => (
    <div>
      <h3 id="outside-label">Shared row label</h3>
      <TextArea aria-labelledby="outside-label" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Shared row label' });
    await expect(field.tagName.toLowerCase()).toBe('textarea');
    await expect(canvasElement.querySelector('.kit-field__label')).toBeNull();
  },
};
