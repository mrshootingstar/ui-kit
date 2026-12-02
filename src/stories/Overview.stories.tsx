import type { Meta, StoryObj } from '@storybook/react-vite';
import { Overview } from './Overview';

const meta = {
  title: 'Overview',
  component: Overview,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Overview>;

export default meta;

export const AllComponents: StoryObj<typeof meta> = { name: 'All components' };
