import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { SearchField } from './SearchField';

const docs = `
A search bar (React Aria \`SearchField\`): one filled row with an optional decorative search glyph and, when \`clearIcon\` is given, a visible clear button that shows while there is text. Escape clears; Enter calls \`onSubmit\`. The field has no visible label, so \`label\` names it for assistive technology and \`placeholder\` says what to type. A press anywhere on the row focuses the text.

**Props:** \`label\` (required), \`placeholder\`, \`icon\`, \`clearIcon\`, \`clearLabel\` (\`Clear search\` by default), \`className\`, \`ref\`, and React Aria's \`value\`, \`defaultValue\`, \`onChange\`, \`onSubmit\`, \`onClear\`, \`isDisabled\`, \`autoFocus\` and the rest of its SearchField props.

**Classes:** \`kit-search-field\`, \`kit-search-field__container\`, \`kit-search-field__icon\`, \`kit-search-field__input\`, \`kit-search-field__clear\`.

**State hooks:** React Aria's \`[data-empty]\`, \`[data-disabled]\`, \`[data-focus-visible]\` (on the input), and \`[data-hovered]\`, \`[data-pressed]\` on the clear button.

**Custom properties:** \`--kit-comp-search-field-container\`, \`--kit-comp-search-field-indicator\` and \`-indicator-width\` (an active-indicator line along the bottom edge, as on a filled text field; width 0 by default, set it such as to 1px for a 3:1 boundary independent of the fill), \`-indicator-focus\` and \`-indicator-width-focus\` (the line while focused; width 0 by default, set it thicker, such as 2px), \`--kit-comp-search-field-input\`, \`--kit-comp-search-field-placeholder\`, \`--kit-comp-search-field-icon\`, \`--kit-comp-search-field-height\`, \`--kit-comp-search-field-padding-inline\`, \`--kit-comp-search-field-gap\`, \`--kit-comp-search-field-shape\` (aliases \`--kit-sys-shape-field\`, the field corner; set that to \`var(--kit-sys-shape-bar)\` for square fields), \`--kit-comp-search-field-icon-size\`, \`--kit-comp-search-field-input-{font,size,weight,line-height,tracking}\`. Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

const meta = {
  title: 'Components/SearchField',
  component: SearchField,
  tags: ['autodocs'],
  args: { label: 'Search items', placeholder: 'Search items', icon: <Icon name="search" />, clearIcon: <Icon name="close" /> },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Typed: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole('searchbox', { name: 'Search items' }), 'paper');
    await expect(canvas.getByRole('button', { name: 'Clear search' })).toBeVisible();
  },
};

export const Disabled: Story = { args: { isDisabled: true, defaultValue: 'paper' } };
