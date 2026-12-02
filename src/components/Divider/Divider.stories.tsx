import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Divider } from './Divider';

const docs = `
A thin rule between groups of content (React Aria \`Separator\`): an \`hr\` when horizontal, a \`div\` with \`aria-orientation\` when vertical. \`inset\` indents both ends.

**Props:** \`orientation\` (\`horizontal\` by default, or \`vertical\`), \`inset\`, \`className\`, \`ref\`.

**Classes:** \`kit-divider\`.

**State hooks:** \`[data-orientation]\`, \`[data-inset]\`.

**Custom properties:** \`--kit-comp-divider-color\`, \`--kit-comp-divider-thickness\`, \`--kit-comp-divider-inset\`.
`;

const meta = {
  title: 'Components/Divider',
  component: Divider,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><p className="kit-showcase__text">Above</p><Story /><p className="kit-showcase__text">Below</p></div>],
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('separator')).toHaveAttribute('data-orientation', 'horizontal');
  },
};

export const Inset: Story = { args: { inset: true } };

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  decorators: [(Story) => <div className="kit-showcase__row"><span>Left</span><Story /><span>Right</span></div>],
};
