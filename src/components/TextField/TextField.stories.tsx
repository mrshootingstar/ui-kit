import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from '../../stories/icons';
import { IconButton } from '../IconButton';
import { TextField, type TextFieldProps } from './TextField';

/** The stories use the visible-label form; OutsideLabel shows the other two. */
type Labelled = Extract<TextFieldProps, { label: ReactNode }>;

const docs = `
A filled, single-line text field with a label above the value, an optional description and an error message.

**Props:** \`label\`, or \`aria-labelledby\` or \`aria-label\` when the label sits outside the field (no label is drawn inside the container then; one of the three is required), \`description\`, \`requiredLabel\` (text alternative for the required asterisk, default \`required\`), \`error\` (marks the field invalid and shows the message), \`placeholder\`, \`prefix\` (fixed text before the value, such as a calling code; it also describes the input), \`trailing\` (one IconButton inside the fill on the trailing edge, after the input in focus order, with its own state layers; toggle-ready with \`aria-pressed\`; disable it with the field), \`autoCapitalize\`, \`autoCorrect\`, \`spellCheck\` (forwarded to the native control, for code and name entry), \`className\`, and every React Aria TextField prop (\`value\`, \`defaultValue\`, \`onChange\`, \`isRequired\`, \`isDisabled\`, \`isReadOnly\`, \`isInvalid\`, \`validate\`, \`name\`, \`type\`...).

**Classes:** \`kit-text-field\`, \`kit-text-field__container\`, \`kit-text-field__label\`, \`kit-text-field__required\`, \`kit-text-field__frame\`, \`kit-text-field__trailing\`, \`kit-text-field__row\`, \`kit-text-field__prefix\`, \`kit-text-field__input\`, \`kit-text-field__description\`, \`kit-text-field__error\`.

**State hooks:** on the root \`[data-invalid]\`, \`[data-disabled]\`, \`[data-readonly]\`, \`[data-required]\`; on the input \`[data-focused]\`, \`[data-focus-visible]\`, \`[data-hovered]\`.

**Custom properties:** \`--kit-comp-text-field-container\`, \`--kit-comp-text-field-input\`, \`--kit-comp-text-field-label\`, \`--kit-comp-text-field-label-focus\`, \`--kit-comp-text-field-indicator\`, \`--kit-comp-text-field-indicator-focus\`, \`--kit-comp-text-field-indicator-width\`, \`--kit-comp-text-field-indicator-width-focus\`, \`--kit-comp-text-field-indicator-grow-duration\` (0 by default; set it to \`var(--kit-sys-motion-duration-medium)\` and the focus line grows from the centre, in every field that shares this look), \`--kit-comp-text-field-supporting\`, \`--kit-comp-text-field-prefix\`, \`--kit-comp-text-field-prefix-gap\`, \`--kit-comp-text-field-error\`, \`--kit-comp-text-field-disabled\`, \`--kit-comp-text-field-shape\` (aliases \`--kit-sys-shape-field\`, the field corner; set that to \`var(--kit-sys-shape-bar)\` for square fields), \`--kit-comp-text-field-container-height\`, \`--kit-comp-text-field-padding-inline\`, \`--kit-comp-text-field-padding-block\`, \`--kit-comp-text-field-gap\`, \`--kit-comp-text-field-input-*\`, \`--kit-comp-text-field-label-*\`, \`--kit-comp-text-field-supporting-*\`. Shared: \`--kit-sys-target-min\`, \`--kit-sys-density-scale\`, \`--kit-sys-focus-*\`, \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/TextField',
  component: TextField,
  tags: ['autodocs'],
  args: { label: 'Display name', onChange: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.type(within(canvasElement).getByLabelText('Display name'), 'Alex');
    await expect(args.onChange).toHaveBeenLastCalledWith('Alex');
  },
};

export const WithValue: Story = { args: { defaultValue: 'Sample text' } };

export const WithDescription: Story = {
  args: { description: 'Shown to other people in your group.' },
};

export const WithPlaceholder: Story = { args: { placeholder: 'For example, Sam' } };

export const Invalid: Story = {
  args: { defaultValue: 'x', error: 'Use at least two characters.', description: 'Shown to other people.' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Display name');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(expect.stringContaining('Use at least two characters.'));
  },
};

export const Required: Story = {
  args: { isRequired: true },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Display name required' });
    await expect(input).toBeRequired();
    await expect(within(canvasElement).getByText('*')).toBeVisible();
  },
};

export const Disabled: Story = { args: { isDisabled: true, defaultValue: 'Locked value' } };

/** Disabled on the highest surface tier: the description, often the reason, stays readable. */
export const DisabledWithDescription: Story = {
  args: { isDisabled: true, defaultValue: 'Locked value', description: 'Booking closes 48 hours before the session.' },
  decorators: [(Story) => <div className="kit-showcase__tinted"><Story /></div>],
};

export const ReadOnly: Story = { args: { isReadOnly: true, defaultValue: 'Read-only value' } };

/** `--kit-comp-text-field-indicator-grow-duration` above 0: the focus line grows from the centre. */
export const GrowingIndicator: Story = {
  decorators: [
    (Story) => (
      <div style={{ '--kit-comp-text-field-indicator-grow-duration': 'var(--kit-sys-motion-duration-medium)' } as CSSProperties}>
        <Story />
      </div>
    ),
  ],
};

export const Focused: Story = {
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByLabelText('Display name')).toHaveFocus();
  },
};

/** \`prefix\`: fixed text before the value, read out as the input's description. */
export const WithPrefix: Story = {
  args: { label: 'Phone number', prefix: '+1', type: 'tel', defaultValue: '555 0100' },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Phone number' });
    await expect(input).toHaveAccessibleDescription('+1');
  },
};

function PasswordField({ isDisabled }: { isDisabled?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <TextField
      label="Password"
      type={shown ? 'text' : 'password'}
      defaultValue="example"
      isDisabled={isDisabled}
      trailing={
        <IconButton
          icon={<Icon name={shown ? 'visibilityOff' : 'visibility'} />}
          label="Show password"
          aria-pressed={shown}
          onPress={() => setShown((value) => !value)}
          isDisabled={isDisabled}
        />
      }
    />
  );
}

/** \`trailing\`: one IconButton inside the fill, after the input in focus order; here a show-password toggle. */
export const WithTrailingAction: Story = {
  render: () => <PasswordField />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: 'Show password' });
    await userEvent.tab();
    await expect(canvas.getByLabelText('Password')).toHaveFocus();
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByLabelText('Password')).toHaveAttribute('type', 'text');
  },
};

export const WithTrailingActionDisabled: Story = { render: () => <PasswordField isDisabled /> };

/** A code field: capitals on the mobile keyboard, no autocorrect or spellcheck. */
export const CodeEntry: Story = {
  args: { label: 'Access code', autoCapitalize: 'characters', autoCorrect: 'off', spellCheck: false },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Access code' });
    await expect(input).toHaveAttribute('autocapitalize', 'characters');
    await expect(input).toHaveAttribute('spellcheck', 'false');
  },
};

export const OutsideLabel: Story = {
  render: () => (
    <div>
      <h3 id="outside-label">Shared row label</h3>
      <TextField aria-labelledby="outside-label" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Shared row label' });
    await expect(field.tagName.toLowerCase()).toBe('input');
    await expect(canvasElement.querySelector('.kit-field__label')).toBeNull();
  },
};
