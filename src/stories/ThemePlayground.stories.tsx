import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import type { Contrast, Mode } from '../../tooling/theme/schemes.ts';
import { ThemePlayground } from './ThemePlayground';

const docs = `
Set the three seed colours and see every component re-themed live, in the toolbar's mode and contrast level.
The contrast report runs the token build's 4.5:1 check across all six mode and contrast pairs, and
**Copy preset JSON** copies a preset file for \`ui-kit-theme <preset.json> -o theme.css\`.
`;

const meta = {
  title: 'Theme playground',
  parameters: { layout: 'padded', docs: { description: { component: docs } } },
} satisfies Meta;

export default meta;

const primaryOf = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>('[data-playground]')?.style.getPropertyValue('--kit-sys-color-primary');

const render: StoryObj['render'] = (_args, { globals }) => (
  <ThemePlayground preset={String(globals.preset ?? 'm3-expressive')} mode={(globals.mode ?? 'light') as Mode} contrast={(globals.contrast ?? 'medium') as Contrast} />
);

export const Playground: StoryObj = { name: 'Theme playground', render };

/** Test only (hidden from the sidebar): a new seed re-themes the preview scope. */
export const ReThemesOnSeedChange: StoryObj = {
  tags: ['!dev', '!autodocs'],
  render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const before = primaryOf(canvasElement);
    await expect(before).toMatch(/^#[0-9a-f]{6}$/);

    const field = canvas.getByRole('textbox', { name: 'Primary seed' });
    await userEvent.clear(field);
    await userEvent.type(field, '#8a1c7c');

    await waitFor(() => expect(primaryOf(canvasElement)).not.toBe(before));
    await expect(canvas.getByLabelText('Preset JSON')).toHaveTextContent('"primary": "#8a1c7c"');
  },
};
