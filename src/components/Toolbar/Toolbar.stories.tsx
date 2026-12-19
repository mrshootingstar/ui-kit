import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Button } from '../Button';
import { ConnectedButtonGroup } from '../ConnectedButtonGroup';
import { IconButton } from '../IconButton';
import { Link } from '../Link';
import { Toolbar, type ToolbarProps } from './Toolbar';

const docs = `
A labelled row of tools (React Aria \`Toolbar\`, ARIA toolbar pattern) laid out with the kit's spacing. It is one tab stop: Tab enters it once, on the tool used last (the first tool the first time), the arrow keys move between all its tools (Left and Right when horizontal, Up and Down when vertical, mirrored in right-to-left text) and Tab leaves it. A \`ConnectedButtonGroup\` inside joins the same arrow order and stays a named group; as in the ARIA toolbar example, moving focus onto a segment does not choose it, Space or Enter does. Disabled tools are skipped.

**Props:** \`label\` (required, the toolbar's accessible name), \`orientation\` (\`horizontal\` | \`vertical\`, default \`horizontal\`), \`id\`, \`children\`, \`className\`, \`ref\`. Tools are kit \`IconButton\`, \`Button\` (also its link form with \`href\`) and \`ConnectedButtonGroup\`. \`Toolbar.Separator\` (\`className\`, \`ref\`) is a rule between groups of tools, drawn across the toolbar's direction. A tool that turns a state on and off, such as a text format, is an \`IconButton\` with \`isSelected\` (\`aria-pressed\`); see TextArea's FormattingToolbar.

**Layout:** a horizontal toolbar is a flex row that wraps onto more lines when it is too narrow, so every tool stays visible and the page never scrolls sideways; a vertical one is a column.

**Classes:** \`kit-toolbar\`, \`kit-toolbar__separator\`.

**State hooks:** toolbar \`[data-orientation]\` (\`horizontal\` | \`vertical\`); separator \`[data-orientation]\` (the rule's own direction, across the toolbar's).

**Custom properties:** \`--kit-comp-toolbar-gap\`, \`--kit-comp-toolbar-separator-color\`, \`--kit-comp-toolbar-separator-width\`, \`--kit-comp-toolbar-separator-spacing\`.
`;

function Tools(props: Partial<ToolbarProps>) {
  return (
    <Toolbar label="Zoom" {...props}>
      <IconButton icon={<Icon name="remove" />} label="Zoom out" />
      <Button variant="text">100%</Button>
      <IconButton icon={<Icon name="add" />} label="Zoom in" />
      <Toolbar.Separator />
      <ConnectedButtonGroup label="View" defaultSelectedKeys={['page']} disallowEmptySelection>
        <ConnectedButtonGroup.Item id="page">Page</ConnectedButtonGroup.Item>
        <ConnectedButtonGroup.Item id="spread">Spread</ConnectedButtonGroup.Item>
      </ConnectedButtonGroup>
      <Toolbar.Separator />
      <Button variant="text" href="#source" iconEnd={<Icon name="openInNew" />}>
        Source
      </Button>
    </Toolbar>
  );
}

const meta = {
  title: 'Components/Toolbar',
  component: Toolbar,
  tags: ['autodocs'],
  args: { label: 'Zoom', children: null },
  parameters: { docs: { description: { component: docs } } },
  render: (args) => (
    <div className="kit-showcase__stack">
      <button type="button">Before</button>
      <Tools orientation={args.orientation} />
      <button type="button">After</button>
    </div>
  ),
} satisfies Meta<ToolbarProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('toolbar', { name: 'Zoom' })).toHaveAttribute('aria-orientation', 'horizontal');
    await userEvent.click(canvas.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Zoom out' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'Page' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'Spread' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('link', { name: 'Source' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After' })).toHaveFocus();
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Before' }));
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('button', { name: '100%' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(canvas.getByRole('button', { name: 'Zoom out' })).toHaveFocus();
  },
};

export const WithExternalLink: Story = {
  render: () => (
    <Toolbar label="Document">
      <IconButton icon={<Icon name="menuBook" />} label="Contents" />
      <Toolbar.Separator />
      <Link href="https://example.com/" isExternal>
        Official source
      </Link>
    </Toolbar>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('link', { name: 'Official source opens in a new tab' })).toHaveAttribute('target', '_blank');
  },
};
