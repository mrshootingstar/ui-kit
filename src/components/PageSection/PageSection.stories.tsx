import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from '../Button';
import { Grid } from '../Grid';
import { PageSection } from './PageSection';

const docs = `
A page section: an optional label and the title sit above the content on the same column edge at every width, in DOM order. The section is named by its title; consecutive sections are parted by a rule. Two neighbours are one section gap apart (\`--kit-comp-page-section-spacing\`, 24px): between plain sections the rule sits in the middle of it, and a band keeps the whole gap to its neighbours. With \`tone\`, the section sits on a full-width band on that role's container (\`secondary\` or \`tertiary\`) with its on-container ink for the label, title and body; the band's fill parts it from its neighbours, so no rule sits next to it. The band fills the section's own box: place the section where it should run full width.

**Props:** \`title\` (required), \`label\`, \`id\` (the heading's id; generated when left out), \`headingLevel\` (2, 3 or 4; default 2), \`tone\` (\`secondary\` | \`tertiary\`; plain when left out), \`children\`, \`className\`, \`titleRef\` (the title heading, which then takes \`tabIndex={-1}\`, so a page opened at a section can move focus to its title on arrival; the title shows the focus ring), \`subgrid\` (opt-in: inside a \`Grid\` or a subgrid \`Grid.Item\`, the section spans the grid and its header and body take the grid's own column lines with \`grid-template-columns: subgrid\`, the column gap inherited; place the body's content in \`Grid.Item\`s. Under comfort it stacks like the grid. A toned band's padding insets its edge columns. Needs Safari 16 or Chrome 117).

**Subgrid:** with \`subgrid\`, the label and title sit on the grid's first column line and the body's \`Grid.Item\`s on the page grid's lines, at every width.

**Classes:** \`kit-page-section\`, \`kit-page-section__header\`, \`kit-page-section__label\`, \`kit-page-section__title\`, \`kit-page-section__body\`.

**State hooks:** \`[data-tone]\`, \`[data-subgrid]\`.

**Custom properties:** \`--kit-comp-page-section-gap\`, \`--kit-comp-page-section-header-gap\`, \`--kit-comp-page-section-spacing\`, \`--kit-comp-page-section-rule\`, \`--kit-comp-page-section-rule-width\`, \`--kit-comp-page-section-title\`, \`--kit-comp-page-section-title-*\`, \`--kit-comp-page-section-label\`, \`--kit-comp-page-section-label-*\`, \`--kit-comp-page-section-band-padding-block\`, \`--kit-comp-page-section-band-padding-inline\`, \`--kit-comp-page-section-band-shape\`, \`--kit-comp-page-section-{secondary,tertiary}-container\`, \`--kit-comp-page-section-{secondary,tertiary}-label\`, \`--kit-comp-page-section-subgrid-row-gap\` (between rows of a subgrid section's body).
`;

const meta = {
  title: 'Layout/PageSection',
  component: PageSection,
  tags: ['autodocs'],
  args: { title: 'Account', children: <p>Your name and how we reach you.</p> },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof PageSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('region', { name: 'Account' })).toBeInTheDocument();
  },
};

export const WithLabel: Story = { args: { label: 'Step 2 of 3', title: 'Choose a plan' } };

export const Sequence: Story = {
  render: () => (
    <Grid>
      <Grid.Item span={8}>
        <PageSection title="Account">
          <p>Your name and how we reach you.</p>
        </PageSection>
        <PageSection title="Reminders" label="Optional">
          <p>When we nudge you to come back.</p>
        </PageSection>
      </Grid.Item>
    </Grid>
  ),
};

export const Toned: Story = {
  render: () => (
    <>
      <PageSection title="Account">
        <p>Your name and how we reach you.</p>
      </PageSection>
      <PageSection title="How it started" label="Story" tone="tertiary">
        <p>A short story set apart from the page.</p>
      </PageSection>
      <PageSection title="Help" tone="secondary">
        <p>Where to ask when something goes wrong.</p>
      </PageSection>
    </>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('region', { name: 'How it started' })).toHaveAttribute('data-tone', 'tertiary');
    await expect(canvas.getByRole('region', { name: 'Help' })).toHaveAttribute('data-tone', 'secondary');
  },
};

function ArrivalExample() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <Button variant="tonal" onPress={() => titleRef.current?.focus()}>
        Go to account
      </Button>
      <PageSection title="Your account" id="settings-account" titleRef={titleRef}>
        <p>Name, email and sign-in.</p>
      </PageSection>
    </>
  );
}

export const FocusOnArrival: Story = {
  args: { title: 'Your account', children: null },
  render: () => <ArrivalExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Go to account' }));
    await expect(canvas.getByRole('heading', { name: 'Your account' })).toHaveFocus();
  },
};


/** A subgrid section in a 12-column grid: its title and the items in its body sit on the page grid's column lines. */
export const Subgrid: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <Grid columns="12">
      {Array.from({ length: 12 }, (_, index) => (
        <Grid.Item key={index} spans={{ compact: 1, medium: 1, expanded: 1 }} className="kit-showcase__column">
          <div className="kit-showcase__cell">{String(index + 1)}</div>
        </Grid.Item>
      ))}
      <PageSection subgrid label="Step 2 of 3" title="Choose a plan">
        <Grid.Item spans={{ compact: 4, medium: 4, expanded: 4 }}>
          <p>Label column, 4/12.</p>
        </Grid.Item>
        <Grid.Item spans={{ compact: 8, medium: 8, expanded: 8 }}>
          <p>Body column, 8/12, on the same lines as the page grid.</p>
        </Grid.Item>
      </PageSection>
    </Grid>
  ),
};
