import type { Meta, StoryObj } from '@storybook/react-vite';
import { Chip } from '../Chip';
import { ChipGroup } from './ChipGroup';

const docs = `
A wrapping row of chips (a \`ul\`) that folds a long set to its first few. With \`foldFrom\` (6) or more chips it shows \`maxVisible\` (4) and a text button, "+N more", that shows the rest in place and then reads "Show fewer"; a smaller set shows whole, so it never offers "+1 more". Folded chips are not rendered, so assistive technology meets only what shows. The button has \`aria-expanded\` and \`aria-controls\`, and keeps focus as it toggles. A long label wraps inside its chip at large text sizes.

**Props:** \`label\` (required, the list's name), \`children\` (kit \`Chip\` elements), \`maxVisible\`, \`foldFrom\`, \`moreLabel(hidden)\`, \`lessLabel\` (translate both), \`className\`.

**Classes:** \`kit-chip-group\`, \`kit-chip-group__list\`, \`kit-chip-group__item\`, \`kit-chip-group__toggle\`.

**Custom properties:** \`--kit-comp-chip-group-gap\`; the chips and the button keep their own tokens.
`;

const names = ['Studio', 'Shop', 'Personal', 'Newsletter', 'Community page with a much longer name', 'Archive', 'Events', 'Press', 'Partners'];

const meta = {
  title: 'Components/ChipGroup',
  component: ChipGroup,
  tags: ['autodocs'],
  args: { label: 'Accounts', children: null },
  render: (args) => (
    <ChipGroup {...args}>
      {names.map((name) => (
        <Chip key={name} kind="status" status="neutral">
          {name}
        </Chip>
      ))}
    </ChipGroup>
  ),
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof ChipGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Folded: Story = {};

/** Five chips show whole: never "+1 more". */
export const Short: Story = {
  render: (args) => (
    <ChipGroup {...args}>
      {names.slice(0, 5).map((name) => (
        <Chip key={name} kind="status">
          {name}
        </Chip>
      ))}
    </ChipGroup>
  ),
};
