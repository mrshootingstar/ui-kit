import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { ChoiceList, ChoiceListItem, type ChoiceListProps, type ChoiceMark } from './ChoiceList';

const docs = `
Answer choices for a question: full-width rows with wrapping text. Pressing one answers at once (no confirm step, so not radio buttons); the caller then locks the list and marks the choices. A mark is shown by a container role (success, error or secondary container), a heavier label and a mark (a check for right and selected, a cross for wrong) as well as by its name.

**Semantics:** a named list (\`ul\`, so screen readers count the answers) of React Aria buttons. The chosen one is \`aria-pressed="true"\`, the others \`"false"\`. A mark's text (\`rightLabel\`, \`wrongLabel\` or \`selectedLabel\`) is appended inside the button as visually hidden text, so the name reads "Paris, Right answer" and still starts with the visible text (WCAG 2.5.3). A \`marker\` (such as a letter a picture refers to) is ordinary content at the start of the button, followed by a visually hidden ", ", so the name reads "A, Stop at the line": read once, never doubled in the label. To keep a marker silent, pass it as \`<span aria-hidden>A</span>\`; the separator is then left out too. Locked choices are \`aria-disabled\` rather than \`disabled\`: they stay in the tab order and keep their colours, so a keyboard or screen-reader user can go back over the marks; a press on them does nothing.

**ChoiceList props:** \`label\` (required, names the list), \`value\` / \`defaultValue\` (an item \`id\` or \`null\`), \`onChange(id)\` (not called again for the chosen item or while locked), \`isDisabled\` (locks every choice), \`marks\` (\`Record<id, 'right' | 'wrong' | 'selected'>\`; without one, the chosen item is marked \`selected\`), \`rightLabel\` (default "Right answer"), \`wrongLabel\` (default "Wrong answer"), \`selectedLabel\` (default "Your answer"), \`emphasizeRight\` (default \`true\`: a mark that turns \`right\` after mount grows and fades in once, with emphasized-decelerate easing; a row already right on first render, such as a restored page, shows its mark still; stopped under reduced motion by the kit's motion fallback; never moves layout), \`className\`, \`ref\`.

**ChoiceListItem props:** \`id\`, \`children\` (the choice's text), \`marker\` (a short leading key in a fixed-width outlined box, on the baseline of the label's first line; the trailing mark slot is unchanged), \`className\`, \`ref\`.

**Classes:** \`kit-choice-list\`, \`kit-choice-list-item\`, \`kit-choice-list-item__button\`, \`kit-choice-list-item__label\`, \`kit-choice-list-item__mark-label\` (visually hidden), \`kit-choice-list-item__mark\`; with a marker, \`kit-choice-list-item__content\` (wraps marker and label), \`kit-choice-list-item__marker\`, \`kit-choice-list-item__marker-separator\` (visually hidden).

**State hooks:** list \`[data-disabled]\`; item \`[data-mark]\` (\`right\` | \`wrong\` | \`selected\`), \`[data-selected]\`, \`[data-disabled]\`, \`[data-emphasized]\` (a right mark that appeared after mount, while \`emphasizeRight\` is on); button \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`.

**Custom properties:** \`--kit-comp-choice-list-gap\`, \`--kit-comp-choice-list-min-height\`, \`--kit-comp-choice-list-padding-block\`, \`--kit-comp-choice-list-padding-inline\`, \`--kit-comp-choice-list-content-gap\`, \`--kit-comp-choice-list-shape\`, \`--kit-comp-choice-list-container\`, \`--kit-comp-choice-list-label\`, \`--kit-comp-choice-list-locked-label\`, \`--kit-comp-choice-list-selected-container\`, \`--kit-comp-choice-list-selected-label\`, \`--kit-comp-choice-list-right-container\`, \`--kit-comp-choice-list-right-label\`, \`--kit-comp-choice-list-wrong-container\`, \`--kit-comp-choice-list-wrong-label\`, \`--kit-comp-choice-list-marked-weight\`, \`--kit-comp-choice-list-mark-size\`, \`--kit-comp-choice-list-mark-stroke\`, \`--kit-comp-choice-list-mark-emphasis-duration\`, \`--kit-comp-choice-list-mark-emphasis-easing\`, \`--kit-comp-choice-list-marker-box-size\`, \`--kit-comp-choice-list-marker-padding-inline\`, \`--kit-comp-choice-list-marker-outline\`, \`--kit-comp-choice-list-marker-shape\`, \`--kit-comp-choice-list-marker-label-*\` (type), \`--kit-comp-choice-list-label-*\` (type).
`;

// The hidden mark text is out of flow, so some name computations put a space before its comma.
const answers = [
  { id: 'a', marker: 'A', text: 'Paris' },
  { id: 'b', marker: 'B', text: 'Lyon' },
  { id: 'c', marker: 'C', text: 'Marseille, the largest port on the southern coast, a long answer that wraps onto a second line' },
];

function Quiz({ graded, withMarkers = false, onChange, ...props }: Partial<ChoiceListProps> & { graded: boolean; withMarkers?: boolean }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const marks: Record<string, ChoiceMark> = {};
  if (graded && chosen) {
    marks.a = 'right';
    if (chosen !== 'a') marks[chosen] = 'wrong';
  }
  return (
    <ChoiceList
      {...props}
      label="Which city is the capital of France?"
      value={chosen}
      onChange={(id) => {
        setChosen(id);
        onChange?.(id);
      }}
      isDisabled={chosen !== null}
      marks={marks}
    >
      {answers.map((answer) => (
        <ChoiceListItem key={answer.id} id={answer.id} marker={withMarkers ? answer.marker : undefined}>
          {answer.text}
        </ChoiceListItem>
      ))}
    </ChoiceList>
  );
}

const meta = {
  title: 'Components/ChoiceList',
  component: ChoiceList,
  tags: ['autodocs'],
  args: { label: 'Answers', onChange: fn(), children: null },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<ChoiceListProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Graded: a press answers, every choice locks, the right one is marked right and a wrong pick wrong. */
export const Graded: Story = {
  render: (args) => <Quiz graded onChange={args.onChange} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Lyon' }));
    await expect(args.onChange).toHaveBeenCalledWith('b');
    for (const button of canvas.getAllByRole('button')) await expect(button).toHaveAttribute('aria-disabled', 'true');
    await expect(canvas.getByRole('button', { name: /^Paris ?, Right answer$/ })).toHaveAttribute('aria-pressed', 'false');
    await expect(canvas.getByRole('button', { name: /^Lyon ?, Wrong answer$/ })).toHaveAttribute('aria-pressed', 'true');
    // The right mark appeared after mount, so it carries the emphasis hook; the wrong one does not.
    await expect(canvas.getByRole('button', { name: /^Paris ?, Right answer$/ }).closest('li')).toHaveAttribute('data-emphasized', 'true');
    await expect(canvas.getByRole('button', { name: /^Lyon ?, Wrong answer$/ }).closest('li')).not.toHaveAttribute('data-emphasized');
    await userEvent.click(canvas.getByRole('button', { name: /^Paris ?, Right answer$/ }));
    await expect(args.onChange).toHaveBeenCalledTimes(1);
  },
};

/** Ungraded: the pick is only held as selected. */
export const Ungraded: Story = {
  render: (args) => <Quiz graded={false} onChange={args.onChange} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Paris' }));
    const pick = canvas.getByRole('button', { name: /^Paris ?, Your answer$/ });
    await expect(pick).toHaveAttribute('aria-pressed', 'true');
    await expect(pick.closest('li')).toHaveAttribute('data-mark', 'selected');
  },
};

/** Every mark at once, locked, with translated mark labels. */
export const Marks: Story = {
  render: () => (
    <ChoiceList label="Marks" value="b" isDisabled marks={{ a: 'right', b: 'wrong', c: 'selected' }} rightLabel="Right" wrongLabel="Wrong" selectedLabel="Picked">
      <ChoiceListItem id="a">Right choice</ChoiceListItem>
      <ChoiceListItem id="b">Wrong choice</ChoiceListItem>
      <ChoiceListItem id="c">Selected choice</ChoiceListItem>
      <ChoiceListItem id="d">Neutral choice</ChoiceListItem>
    </ChoiceList>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    // Marks present on the first render (a restored page) are shown still.
    await expect(canvas.getByRole('button', { name: /^Right choice ?, Right$/ }).closest('li')).not.toHaveAttribute('data-emphasized');
    await expect(canvas.getByRole('button', { name: 'Neutral choice' })).toHaveAttribute('aria-disabled', 'true');
  },
};

/** Markers: a leading letter in a fixed-width slot, read first in the name ("A, Paris"), aligned with the first line of wrapping text. */
export const Marker: Story = {
  render: (args) => <Quiz graded withMarkers onChange={args.onChange} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /^B, Lyon$/ }));
    await expect(args.onChange).toHaveBeenCalledWith('b');
    const right = canvas.getByRole('button', { name: /^A, Paris ?, Right answer$/ });
    await expect(right.closest('li')).toHaveAttribute('data-emphasized', 'true');
    await expect(canvas.getByRole('button', { name: /^B, Lyon ?, Wrong answer$/ }).closest('li')).not.toHaveAttribute('data-emphasized');
  },
};

/** Each row state painted through its documented hook, without interaction. */
export const States: Story = {
  render: () => (
    <ul className="kit-choice-list" aria-hidden="true">
      {(['hovered', 'pressed', 'focus-visible'] as const).map((hook) => (
        <li key={hook} className="kit-choice-list-item">
          <span className="kit-choice-list-item__button" {...{ [`data-${hook}`]: true }}>
            <span className="kit-choice-list-item__label">{hook}</span>
            <span className="kit-choice-list-item__mark" />
          </span>
        </li>
      ))}
      <li className="kit-choice-list-item" data-disabled>
        <span className="kit-choice-list-item__button">
          <span className="kit-choice-list-item__label">locked</span>
          <span className="kit-choice-list-item__mark" />
        </span>
      </li>
    </ul>
  ),
};
