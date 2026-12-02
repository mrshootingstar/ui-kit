import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import { StateHooks } from '../../stories/StateHooks';
import { TabLinks, Tabs, type TabLink, type TabsProps } from './Tabs';

const docs = `
Material 3 tab rows in two variants: \`primary\` (under a top app bar, switching main views; the indicator spans the label) and \`secondary\` (within a view; the indicator spans the tab). The chosen tab shows an indicator and a bolder label as well as its colour. Each tab is at least the target size tall and wide; the row scrolls sideways when it is too narrow.

**Panels:** \`Tabs\` (React Aria \`Tabs\`, \`TabList\`, \`Tab\`, \`TabPanel\`) switches panels on one page. Arrow keys move between tabs and show their panels; Home and End jump to the ends. Props: \`variant\` (\`primary\` | \`secondary\`, default \`primary\`), \`selectedKey\`, \`defaultSelectedKey\`, \`onSelectionChange(id)\`, \`disabledKeys\`, \`isDisabled\`, \`className\`. Parts: \`Tabs.List\` (\`aria-label\` or \`aria-labelledby\`, \`className\`), \`Tabs.Tab\` (\`id\`, \`count\`, \`isDisabled\`, \`className\`), \`Tabs.Panel\` (\`id\`, \`className\`).

**Links:** \`TabLinks\` draws the same row as a \`nav\` landmark of React Aria \`Link\`s, each to its own page; the current one is \`aria-current="page"\`, so the back button and new-tab clicks keep working. Router agnostic like NavigationBar: real links by default, \`onNavigate(id)\` for client routing (modified clicks keep the browser's behaviour), or an app-wide React Aria \`RouterProvider\`. Props: \`label\` (the landmark's name), \`variant\`, \`items\` (\`{ id, label, href, count? }[]\`), \`current\` (an id), \`onNavigate\`, \`className\`.

**Count:** \`count\` shows a number after the label in a tonal box, formatted for the locale and read as part of the tab's name ("Waiting 3").

**Classes:** \`kit-tabs\`, \`kit-tab-links\` (links root), \`kit-tabs__list\`, \`kit-tabs__entry\` (links only), \`kit-tabs__tab\`, \`kit-tabs__content\`, \`kit-tabs__label\`, \`kit-tabs__count\`, \`kit-tabs__panel\`.

**State hooks:** root \`[data-variant]\` (\`primary\` | \`secondary\`); tab \`[data-selected]\` (panels), \`[data-current]\` (links), \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`, \`[data-disabled]\`; panel \`[data-focus-visible]\`.

**Custom properties:** \`--kit-comp-tabs-container\`, \`--kit-comp-tabs-divider\`, \`--kit-comp-tabs-divider-width\`, \`--kit-comp-tabs-label\`, \`--kit-comp-tabs-selected-weight\`, \`--kit-comp-tabs-primary-selected-label\`, \`--kit-comp-tabs-primary-indicator\`, \`--kit-comp-tabs-primary-indicator-height\`, \`--kit-comp-tabs-secondary-selected-label\`, \`--kit-comp-tabs-secondary-indicator\`, \`--kit-comp-tabs-secondary-indicator-height\`, \`--kit-comp-tabs-indicator-shape\`, \`--kit-comp-tabs-disabled\`, \`--kit-comp-tabs-padding-inline\`, \`--kit-comp-tabs-gap\`, \`--kit-comp-tabs-count-container\`, \`--kit-comp-tabs-count-label\`, \`--kit-comp-tabs-count-shape\`, \`--kit-comp-tabs-count-padding-inline\`, \`--kit-comp-tabs-count-min-width\`, \`--kit-comp-tabs-count-*\` (type), \`--kit-comp-tabs-label-*\` (type, with \`-width\`). Shared: \`--kit-sys-state-disabled-outline-style\`.
`;

function Sections(props: Partial<TabsProps>) {
  return (
    <Tabs {...props}>
      <Tabs.List aria-label="Sections">
        <Tabs.Tab id="general">General</Tabs.Tab>
        <Tabs.Tab id="layout">Layout</Tabs.Tab>
        <Tabs.Tab id="colour">Colour</Tabs.Tab>
        <Tabs.Tab id="sharing">Sharing</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id="general">General settings go here.</Tabs.Panel>
      <Tabs.Panel id="layout">Layout settings go here.</Tabs.Panel>
      <Tabs.Panel id="colour">Colour settings go here.</Tabs.Panel>
      <Tabs.Panel id="sharing">Sharing settings go here.</Tabs.Panel>
    </Tabs>
  );
}

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: { onSelectionChange: fn(), children: null },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<TabsProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => <Sections {...args} variant="primary" />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'Layout' }));
    await expect(args.onSelectionChange).toHaveBeenCalledWith('layout');
    await expect(canvas.getByRole('tabpanel')).toHaveTextContent('Layout settings');
  },
};

export const Secondary: Story = { render: (args) => <Sections {...args} variant="secondary" /> };

export const WithCounts: Story = {
  render: () => (
    <Tabs variant="secondary">
      <Tabs.List aria-label="Queue">
        <Tabs.Tab id="waiting" count={3}>Waiting</Tabs.Tab>
        <Tabs.Tab id="published" count={128}>Published</Tabs.Tab>
        <Tabs.Tab id="rejected" count={0}>Rejected</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id="waiting">Three items wait for review.</Tabs.Panel>
      <Tabs.Panel id="published">Published items.</Tabs.Panel>
      <Tabs.Panel id="rejected">No rejected items.</Tabs.Panel>
    </Tabs>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('tab', { name: 'Waiting 3' })).toHaveAttribute('aria-selected', 'true');
  },
};

export const Disabled: Story = { render: (args) => <Sections {...args} disabledKeys={['colour']} /> };

/** More tabs than fit: the row scrolls sideways and each tab keeps its width. */
export const Scrolling: Story = {
  render: () => (
    <div className="kit-showcase__field">
      <Tabs>
        <Tabs.List aria-label="Months">
          {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'].map((month) => (
            <Tabs.Tab key={month} id={month}>
              {month}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August'].map((month) => (
          <Tabs.Panel key={month} id={month}>
            Entries for {month}.
          </Tabs.Panel>
        ))}
      </Tabs>
    </div>
  ),
};

const links: TabLink[] = [
  { id: 'waiting', label: 'Waiting', href: '#waiting', count: 3 },
  { id: 'published', label: 'Published', href: '#published' },
  { id: 'rejected', label: 'Rejected', href: '#rejected' },
];

function RoutedLinks({ variant }: { variant: 'primary' | 'secondary' }) {
  const [current, setCurrent] = useState('waiting');
  return <TabLinks label="Review queue" variant={variant} items={links} current={current} onNavigate={setCurrent} />;
}

/** \`TabLinks\`: each tab is a link to its own page, routed here through \`onNavigate\`. */
export const Links: Story = {
  render: () => <RoutedLinks variant="secondary" />,
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Review queue' });
    await userEvent.click(within(nav).getByRole('link', { name: 'Published' }));
    await expect(within(nav).getByRole('link', { name: 'Published' })).toHaveAttribute('aria-current', 'page');
  },
};

export const LinksPrimary: Story = { render: () => <RoutedLinks variant="primary" /> };

/** Each state painted through its documented hook, without interaction. */
export const States: Story = {
  render: () => (
    <div className="kit-tabs" data-variant="secondary">
      <StateHooks className="kit-tabs__tab" variants={['secondary']} hooks={['selected', 'hovered', 'pressed', 'focus-visible', 'disabled']}>
        {(state) => (
          <span className="kit-tabs__content">
            <span className="kit-tabs__label">{state === 'secondary' ? 'Default' : state}</span>
          </span>
        )}
      </StateHooks>
    </div>
  ),
};
