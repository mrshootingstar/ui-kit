import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { OneTimeCodeField, type OneTimeCodeFieldProps } from './OneTimeCodeField';

/** The stories use the visible-label form. */
type Labelled = Extract<OneTimeCodeFieldProps, { label: ReactNode }>;

const docs = `
One filled field for a short numeric code sent by text message or email. It asks for the platform's one-time-code autofill (\`autocomplete="one-time-code"\`) and a numeric keyboard (\`inputmode="numeric"\`). Typed and pasted text keeps only its digits, cut to \`length\`, so a pasted "123-456" fills it. It is one field, not one box per digit, so autofill, paste and screen readers treat it as one value.

**Props:** \`label\`, or \`aria-labelledby\` or \`aria-label\` when the label sits outside it; \`length\` (required); \`value\` / \`defaultValue\`; \`onChange(code)\` with the digits after each edit; \`onComplete(code)\` once each time the code reaches \`length\`; \`description\`, \`error\`, \`isRequired\`, \`requiredLabel\`, \`isDisabled\`, \`autoFocus\`, \`name\`, \`className\`, \`ref\`.

**Classes:** \`kit-one-time-code-field\` on the TextField root (\`kit-text-field\`), and TextField's \`kit-text-field__*\`.

**State hooks:** TextField's.

**Custom properties:** \`--kit-comp-one-time-code-field-tracking\` (space between digits), and TextField's.
`;

const meta = {
  title: 'Components/OneTimeCodeField',
  component: OneTimeCodeField,
  tags: ['autodocs'],
  args: { label: 'Verification code', length: 6, description: 'Sent to the number ending 21.' },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<Labelled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: /Verification code/ });
    await userEvent.click(input);
    await userEvent.paste('123-456');
    await expect(input).toHaveValue('123456');
  },
};

export const Invalid: Story = { args: { defaultValue: '123456', error: 'That code has expired. Ask for a new one.' } };
