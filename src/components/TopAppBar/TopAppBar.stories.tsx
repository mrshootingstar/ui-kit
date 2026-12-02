import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { IconButton } from '../IconButton';
import { TopAppBar } from './TopAppBar';

const docs = `
The bar at the top of a screen (a \`header\` landmark): an optional navigation action, the title as the screen's heading (level 1 by default), and the screen's actions. A long title ends in an ellipsis.

**Props:** \`title\`, \`headingLevel\` (1 or 2), \`leading\`, \`actions\`, \`className\`, \`ref\`.

**Classes:** \`kit-top-app-bar\`, \`kit-top-app-bar__leading\`, \`kit-top-app-bar__title\`, \`kit-top-app-bar__actions\`.

**State hooks:** none.

**Custom properties:** \`--kit-comp-top-app-bar-container\`, \`--kit-comp-top-app-bar-title\`, \`--kit-comp-top-app-bar-icon\`, \`--kit-comp-top-app-bar-height\`, \`--kit-comp-top-app-bar-padding-inline\`, \`--kit-comp-top-app-bar-gap\`, \`--kit-comp-top-app-bar-shape\`, \`--kit-comp-top-app-bar-title-{font,size,weight,line-height,tracking}\`.
`;

const meta = {
  title: 'Components/TopAppBar',
  component: TopAppBar,
  tags: ['autodocs'],
  args: { title: 'Library' },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof TopAppBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { level: 1, name: 'Library' })).toBeInTheDocument();
  },
};

export const WithActions: Story = {
  args: {
    title: 'A long screen title that runs out of room on a narrow screen',
    leading: <IconButton icon={<Icon name="arrowBack" />} label="Back" />,
    actions: (
      <>
        <IconButton icon={<Icon name="search" />} label="Search" />
        <IconButton icon={<Icon name="moreVert" />} label="More actions" />
      </>
    ),
  },
};
