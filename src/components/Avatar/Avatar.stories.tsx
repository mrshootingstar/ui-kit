import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Avatar } from './Avatar';

const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="#6b8f71"/><circle cx="20" cy="16" r="7" fill="#e8efe9"/><rect x="8" y="26" width="24" height="14" rx="7" fill="#e8efe9"/></svg>')}`;

const docs = `
A round picture or initials standing for a person or an item. Hidden from assistive technology unless \`label\`led; it is never interactive on its own (put it inside a Button or a list row).

**Props:** \`initials\`, \`src\` (shown instead of the initials), \`label\`, \`className\`, \`ref\`.

**Classes:** \`kit-avatar\`, \`kit-avatar__initials\`, \`kit-avatar__image\`.

**State hooks:** none.

**Custom properties:** \`--kit-comp-avatar-container\`, \`--kit-comp-avatar-label\`, \`--kit-comp-avatar-size\`, \`--kit-comp-avatar-shape\` (round, from the avatar anatomy), \`--kit-comp-avatar-label-{font,size,weight,line-height,tracking}\`.
`;

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { initials: 'AB', label: 'Account' },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Initials: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Account' })).toHaveTextContent('AB');
  },
};

export const Picture: Story = { args: { src: picture, label: 'Profile picture' } };

export const Decorative: Story = { args: { label: undefined, initials: 'C' } };
