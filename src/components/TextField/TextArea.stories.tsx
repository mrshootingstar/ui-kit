import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { useState, type ReactNode } from 'react';
import { iconPath, iconViewBox, type IconName } from '../../icons';
import { Icon } from '../Icon';
import { IconButton } from '../IconButton';
import { Toolbar } from '../Toolbar';
import { TextArea, type TextAreaProps, type TextAreaSelection } from './TextArea';

/** The stories use the visible-label form; OutsideLabel shows the other two. */
type Labelled = Extract<TextAreaProps, { label: ReactNode }>;

const docs = `
A filled, multi-line text field. It shares the TextField look and its tokens.

**Props:** \`label\`, or \`aria-labelledby\` or \`aria-label\` when the label sits outside the field (no label is drawn inside the container then; one of the three is required), \`description\`, \`error\`, \`placeholder\`, \`rows\` (default 3; with \`autoGrow\`, the fewest lines), \`autoGrow\` (grow with the text, or with the placeholder while empty, instead of scrolling; no resize grip), \`maxRows\` (with \`autoGrow\`, the most lines before it scrolls), \`requiredLabel\`, \`autoCapitalize\`, \`autoCorrect\`, \`spellCheck\` (forwarded to the native control, for code and name entry), \`className\`, \`value\`, \`defaultValue\`, \`onChange\`, \`isRequired\`, \`isDisabled\`, \`isInvalid\`, \`validate\`, \`name\`, \`selection\`, \`onSelectionChange\`, \`focusOnSelect\`. \`ref\` is the root element.

**Controlled selection:** \`selection\` (\`TextAreaSelection\`, \`{ start, end }\` as UTF-16 offsets into the value; a caret when they are equal) is selected in the text area on mount and whenever it changes; the field keeps it while focus is elsewhere. \`onSelectionChange\` reports the reader's selection while the field has focus: selecting, caret moves by keyboard or pointer, and typing. Only a changed \`selection\` is applied, so a value update whose report arrives a render later never pulls the caret back; when an edit moves the selection, set \`value\` and \`selection\` in the same update. With \`focusOnSelect\`, each change after the first render also moves focus back to the field, so a toolbar press (pointer or keyboard) returns the reader to the text with the new selection. See FormattingToolbar: the app wraps the selection in light markup and derives each toggle's pressed state (IconButton \`isSelected\`) from the selection.

**Classes:** \`kit-text-area\`, \`kit-text-area__container\`, \`kit-text-area__label\`, \`kit-text-area__required\`, \`kit-text-area__input\`, \`kit-text-area__grow\` and \`kit-text-area__mirror\` (with \`autoGrow\`), \`kit-text-area__description\`, \`kit-text-area__error\`; shared field classes \`kit-field\`, \`kit-field__container\`, \`kit-field__label\`, \`kit-field__required\`, \`kit-field__description\`, \`kit-field__error\`.

**State hooks:** on the root \`[data-invalid]\`, \`[data-disabled]\`, \`[data-readonly]\`, \`[data-required]\`; on the text area \`[data-focused]\`, \`[data-focus-visible]\`, \`[data-hovered]\`.

**Custom properties:** the TextField set, \`--kit-comp-text-field-*\`; \`--kit-comp-text-field-input-weight\` sets the text's weight, and \`autoGrow\` measures the text at that weight. Shared: \`--kit-sys-target-min\`, \`--kit-sys-density-scale\`, \`--kit-sys-focus-*\`, \`--kit-sys-state-disabled-outline-style\`.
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

type Wrap = { kind: 'wrap'; mark: string };
type LinePrefix = { kind: 'line'; prefix: string };
type Format = { name: string; icon: IconName; edit: Wrap | LinePrefix };

/** Light markup the app converts per destination; the text stays a plain string. */
const formats: Format[] = [
  { name: 'Bold', icon: 'format_bold', edit: { kind: 'wrap', mark: '**' } },
  { name: 'Underline', icon: 'format_underlined', edit: { kind: 'wrap', mark: '++' } },
  { name: 'Heading', icon: 'format_h1', edit: { kind: 'line', prefix: '# ' } },
  { name: 'Bulleted list', icon: 'format_list_bulleted', edit: { kind: 'line', prefix: '- ' } },
];

type Draft = { text: string; selection: TextAreaSelection };

const lineStart = (text: string, at: number) => text.lastIndexOf('\n', at - 1) + 1;

/** Whether the format is on at the selection: the selection sits inside the marks, or its line starts with the prefix. */
function isOn({ text, selection: { start, end } }: Draft, edit: Format['edit']) {
  if (edit.kind === 'wrap') return text.slice(start - edit.mark.length, start) === edit.mark && text.slice(end, end + edit.mark.length) === edit.mark;
  return text.startsWith(edit.prefix, lineStart(text, start));
}

/** Turns the format on or off at the selection; the same text stays selected. */
function toggle(draft: Draft, edit: Format['edit']): Draft {
  const { text, selection: { start, end } } = draft;
  const on = isOn(draft, edit);
  if (edit.kind === 'wrap') {
    const size = edit.mark.length;
    if (on) return { text: text.slice(0, start - size) + text.slice(start, end) + text.slice(end + size), selection: { start: start - size, end: end - size } };
    return { text: text.slice(0, start) + edit.mark + text.slice(start, end) + edit.mark + text.slice(end), selection: { start: start + size, end: end + size } };
  }
  const line = lineStart(text, start);
  const shift = on ? -edit.prefix.length : edit.prefix.length;
  const rest = on ? text.slice(line + edit.prefix.length) : edit.prefix + text.slice(line);
  return { text: text.slice(0, line) + rest, selection: { start: Math.max(line, start + shift), end: Math.max(line, end + shift) } };
}

const glyph = (name: IconName) => (
  <Icon
    glyph={
      <svg viewBox={iconViewBox} fill="currentColor" focusable="false" aria-hidden="true">
        <path d={iconPath(name)} />
      </svg>
    }
  />
);

/**
 * A formatting row above a plain-text field (#193): each tool wraps the selection in light markup (or prefixes its
 * line), keeps the same text selected and returns focus to the field. Each toggle's pressed state (\`isSelected\`,
 * written as \`aria-pressed\`) is derived from the selection.
 */
function FormattingDemo() {
  const [draft, setDraft] = useState<Draft>({ text: 'Plain text with a few words to format.', selection: { start: 6, end: 10 } });
  return (
    <div className="kit-showcase__stack" data-proof="formatting">
      <Toolbar label="Formatting">
        {formats.map(({ name, icon, edit }) => (
          <IconButton key={name} icon={glyph(icon)} label={name} isSelected={isOn(draft, edit)} onPress={() => setDraft(toggle(draft, edit))} />
        ))}
        <Toolbar.Separator />
        <IconButton
          icon={glyph('link')}
          label="Link"
          onPress={() => {
            const { text, selection: { start, end } } = draft;
            setDraft({ text: `${text.slice(0, start)}[${text.slice(start, end)}](https://example.com)${text.slice(end)}`, selection: { start: start + 1, end: end + 1 } });
          }}
        />
      </Toolbar>
      <TextArea
        label="Message"
        value={draft.text}
        onChange={(text) => setDraft((now) => ({ ...now, text }))}
        selection={draft.selection}
        onSelectionChange={(selection) => setDraft((now) => ({ ...now, selection }))}
        focusOnSelect
      />
    </div>
  );
}

export const FormattingToolbar: Story = {
  render: () => <FormattingDemo />,
  // Reads only: the pressing is proved in visual/proofs.spec.ts and the unit tests, so the play never races a proof.
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const area = canvas.getByRole<HTMLTextAreaElement>('textbox', { name: 'Message' });
    await expect([area.selectionStart, area.selectionEnd]).toEqual([6, 10]);
    await expect(canvas.getByRole('button', { name: 'Bold' })).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByRole('button', { name: 'Link' })).not.toHaveAttribute('aria-pressed');
  },
};
