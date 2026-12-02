import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { iconPath, iconViewBox, type IconName } from '../../icons';
import { Icon as StoryIcon } from '../../stories/icons';
import { Icon } from '../Icon';
import { ChoiceTileGroup, type ChoiceTileGroupProps } from './ChoiceTileGroup';

const docs = `
One-tap single choice as a grid of tiles, for a question with about four to eight answers. Each tile shows an icon centred above its label. Pressing a tile answers at once, with no confirm step. The caller may then show the tile as busy while it saves, and move on.

**Layout:** a container query, not the viewport, sets the columns: two by default and three from 30rem of container width. Below 18rem (a phone at large text sizes) the tiles stack in one column, so labels keep whole words. Every row is as tall as its tallest tile, and tiles grow with the text. Labels wrap between words and never shrink. Only a single word wider than its tile breaks inside.

**Semantics:** like ChoiceList, a named list (\`ul\`, so screen readers count the answers) of React Aria buttons. The chosen one is \`aria-pressed="true"\`, the others \`"false"\`. Buttons rather than radios, because a radio group chooses as the arrow keys move, and here a choice answers at once (WCAG 3.2.2). Each tile is its own tab stop; Enter or Space answers. The icon is decorative (\`aria-hidden\`), and the label is the name. A locked tile is \`aria-disabled\` rather than \`disabled\`, so it stays in the tab order and its text stays readable. A busy tile is \`aria-busy\`, and its button is React Aria's pending button: presses are ignored, and the change is announced to a focused tile.

**States:** chosen tiles have the secondary container, a solid outline, a bolder label and a check mark at the top end, so the choice is never shown by colour alone. Busy tiles show a spinner in the icon slot. Locked tiles have a dashed edge, a quieter but readable label and a dimmed icon.

**ChoiceTileGroup props:** \`label\` (required, names the list), \`value\` / \`defaultValue\` (a tile \`id\` or \`null\`), \`onChange(id)\` (not called again for the chosen tile, a locked tile or a busy one), \`isDisabled\` (locks every tile), \`className\`, \`ref\`.

**ChoiceTileGroup.Tile props:** \`id\`, \`children\` (the label), \`icon\` (decorative, centred above the label; \`ui-kit/icons\` or any glyph), \`isDisabled\`, \`isBusy\`, \`className\`, \`ref\`.

**Classes:** \`kit-choice-tile-group\` (the container), \`kit-choice-tile-group__tiles\` (the grid list), \`kit-choice-tile\` (each item), \`kit-choice-tile__button\`, \`kit-choice-tile__icon\`, \`kit-choice-tile__label\`, \`kit-choice-tile__check\`.

**State hooks:** group \`[data-disabled]\`; tile \`[data-selected]\`, \`[data-disabled]\`, \`[data-busy]\`; button \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-pending]\`.

**Custom properties:** \`--kit-comp-choice-tile-group-gap\`, \`-min-height\`, \`-padding-block\`, \`-padding-inline\`, \`-content-gap\`, \`-shape\`, \`-container\`, \`-label\`, \`-icon\`, \`-icon-size\`, \`-check-inset\`, \`-outline-width\`, \`-selected-container\`, \`-selected-label\`, \`-selected-outline\`, \`-selected-weight\`, \`-disabled-label\`, \`-label-*\` (type).
`;

const kitIcon = (name: IconName) => <Icon glyph={<svg viewBox={iconViewBox} fill="currentColor" focusable="false"><path d={iconPath(name)} /></svg>} />;

const answers = [
  { id: 'everyone', label: 'Everyone', icon: kitIcon('globe') },
  { id: 'search', label: 'People who search for it', icon: kitIcon('search') },
  { id: 'members', label: 'Members', icon: <StoryIcon name="person" /> },
  { id: 'home', label: 'Only my household', icon: <StoryIcon name="home" /> },
  { id: 'later', label: 'Decide later', icon: <StoryIcon name="settings" /> },
  { id: 'nobody', label: 'Nobody', icon: <StoryIcon name="visibilityOff" /> },
];

const meta = {
  title: 'Components/ChoiceTileGroup',
  component: ChoiceTileGroup,
  tags: ['autodocs'],
  args: { label: 'Who can see this?', onChange: fn(), children: null },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<ChoiceTileGroupProps>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Six answers: two columns in a narrow container, three in a wide one. A press answers at once. */
export const Default: Story = {
  render: (args) => (
    <ChoiceTileGroup {...args}>
      {answers.map((answer) => (
        <ChoiceTileGroup.Tile key={answer.id} id={answer.id} icon={answer.icon}>
          {answer.label}
        </ChoiceTileGroup.Tile>
      ))}
    </ChoiceTileGroup>
  ),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Members' }));
    await expect(args.onChange).toHaveBeenCalledWith('members');
    await expect(canvas.getByRole('button', { name: 'Members' })).toHaveAttribute('aria-pressed', 'true');
  },
};

/** Busy: after a press the caller shows a spinner in the chosen tile's icon slot while it saves the answer. */
export const Busy: Story = {
  render: () => (
    <ChoiceTileGroup label="Who can see this?" value="everyone">
      {answers.slice(0, 4).map((answer) => (
        <ChoiceTileGroup.Tile key={answer.id} id={answer.id} icon={answer.icon} isBusy={answer.id === 'everyone'}>
          {answer.label}
        </ChoiceTileGroup.Tile>
      ))}
    </ChoiceTileGroup>
  ),
  play: async ({ canvasElement }) => {
    const tile = within(canvasElement).getByRole('button', { name: 'Everyone' }).closest('li');
    await expect(tile).toHaveAttribute('aria-busy', 'true');
    await expect(tile?.querySelector('.kit-spinner')).not.toBeNull();
  },
};

/** Every state at once: chosen, busy, a locked tile and a plain one. */
export const States: Story = {
  render: () => (
    <ChoiceTileGroup label="States" defaultValue="chosen">
      <ChoiceTileGroup.Tile id="chosen" icon={kitIcon('globe')}>
        Chosen
      </ChoiceTileGroup.Tile>
      <ChoiceTileGroup.Tile id="busy" icon={kitIcon('search')} isBusy>
        Busy
      </ChoiceTileGroup.Tile>
      <ChoiceTileGroup.Tile id="locked" icon={<StoryIcon name="person" />} isDisabled>
        Locked
      </ChoiceTileGroup.Tile>
      <ChoiceTileGroup.Tile id="plain" icon={<StoryIcon name="home" />}>
        Plain
      </ChoiceTileGroup.Tile>
    </ChoiceTileGroup>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Chosen' })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Locked' })).toHaveAttribute('aria-disabled', 'true');
  },
};

/** Locked: the whole group after an answer, still focusable and readable. */
export const Locked: Story = {
  render: () => (
    <ChoiceTileGroup label="Who can see this?" value="home" isDisabled>
      {answers.slice(0, 4).map((answer) => (
        <ChoiceTileGroup.Tile key={answer.id} id={answer.id} icon={answer.icon}>
          {answer.label}
        </ChoiceTileGroup.Tile>
      ))}
    </ChoiceTileGroup>
  ),
};

/** Long labels: rows take the tallest tile's height, and labels wrap between words. */
export const LongLabels: Story = {
  render: () => (
    <div style={{ maxInlineSize: '22rem' }}>
      <ChoiceTileGroup label="How often?">
        <ChoiceTileGroup.Tile id="daily" icon={<StoryIcon name="star" />}>
          Every day
        </ChoiceTileGroup.Tile>
        <ChoiceTileGroup.Tile id="weekly" icon={<StoryIcon name="menuBook" />}>
          A few times a week, whenever there is time left over
        </ChoiceTileGroup.Tile>
        <ChoiceTileGroup.Tile id="rarely" icon={<StoryIcon name="info" />}>
          Rarely
        </ChoiceTileGroup.Tile>
      </ChoiceTileGroup>
    </div>
  ),
};

/** Each button state painted through its documented hook, without interaction. */
export const Hooks: Story = {
  render: () => (
    <div className="kit-choice-tile-group" aria-hidden="true">
      <ul className="kit-choice-tile-group__tiles">
        {(['hovered', 'pressed', 'focus-visible'] as const).map((hook) => (
          <li key={hook} className="kit-choice-tile">
            <span className="kit-choice-tile__button" {...{ [`data-${hook}`]: true }}>
              <span className="kit-choice-tile__icon">{kitIcon('globe')}</span>
              <span className="kit-choice-tile__label">{hook}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  ),
};
