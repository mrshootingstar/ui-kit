import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Icon as StoryIcon, symbols, type SymbolName } from '../../stories/icons';
import { iconNames, iconPath, iconViewBox } from '../../icons';
import { Icon } from './Icon';

const docs = `
Sizes and colours any glyph the project supplies (\`glyph\`, usually an SVG). The kit ships no icon set, only the path data of a few Material Symbols that sit beside kit components, from \`ui-kit/icons\`: \`iconPath(name)\` (typed by \`IconName\`), \`iconNames\` and \`iconViewBox\`. The other stories use Material Symbols as an example of a project's own set. Without \`label\` it is decorative and hidden from assistive technology; with \`label\` it is an image with that name. It inherits the text colour.

**Props:** \`glyph\` (a React node), \`label\`, \`className\`.

**Classes:** \`kit-icon\`.

**Custom properties:** \`--kit-comp-icon-size\`. Shared: \`--kit-sys-icon-size\`.
`;

const square = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <rect x="4" y="4" width="16" height="16" />
  </svg>
);

const meta = {
  title: 'Components/Icon',
  component: Icon,
  tags: ['autodocs'],
  args: { glyph: square },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Decorative: Story = {};

export const Named: Story = {
  args: { label: 'Square' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('img', { name: 'Square' })).toBeInTheDocument();
  },
};

export const ProjectIconSet: Story = {
  render: () => (
    <div className="kit-showcase__row">
      {(Object.keys(symbols) as SymbolName[]).map((name) => (
        <span key={name} className="kit-showcase__icon">
          <StoryIcon name={name} />
          <span>{name}</span>
        </span>
      ))}
    </div>
  ),
};

/** \`ui-kit/icons\`: the shipped Material Symbols paths, drawn through \`iconPath\` and \`iconViewBox\`. */
export const KitIconPaths: Story = {
  render: () => (
    <div className="kit-showcase__row">
      {iconNames.map((name) => (
        <span key={name} className="kit-showcase__icon">
          <Icon
            glyph={
              <svg viewBox={iconViewBox} fill="currentColor" focusable="false" aria-hidden="true">
                <path d={iconPath(name)} />
              </svg>
            }
          />
          <span>{name}</span>
        </span>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText('verified')).toBeInTheDocument();
  },
};
