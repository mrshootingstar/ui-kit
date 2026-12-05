import type { Meta, StoryObj } from '@storybook/react-vite';
import { useLayoutEffect, useState, type ReactNode } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Icon } from '../../stories/icons';
import { Avatar } from '../Avatar';
import { IconButton } from '../IconButton';
import { Menu } from '../Menu';
import { NavigationBar, NavigationRail, type Destination } from './Navigation';

const docs = `
Top destinations of an app: \`NavigationBar\` along the bottom of a compact screen, \`NavigationRail\` down the side of a wide one. A \`nav\` landmark with a list of React Aria \`Link\`s; the current destination is \`aria-current="page"\` and shows a filled indicator and a bolder label as well as its colour. Router agnostic: real links by default, \`onNavigate(id)\` for client routing (modified clicks keep the browser's behaviour), or an app-wide React Aria \`RouterProvider\`.

**Long labels on the bar:** labels break only between words. When a single word is wider than its share (large text on a phone), the bar shrinks all its labels by one factor until the widest word fits, but never below their size at 100% text; when even that size cannot fit the widest word (five destinations on a phone zoomed to 200%), the bar hides all its labels together and shows icons only, never a mix; each label stays its link's accessible name, the current destination keeps its filled indicator, and targets never fall below 24px. The rail grows with the text size and never shrinks or hides its labels.

**Props:** \`label\` (required, the landmark's name), \`items\` (\`{ id, label, icon, href, badge?, description? }[]\`; \`description\` is read after the name as the link's accessible description and never shown, through a hidden element referenced by \`aria-describedby\`, and leaves the name alone; \`badge\` is \`{ count?, label }\`: a count, capped at 999+, or a dot without one, on the icon, with \`label\` read after the destination's name, such as "Messages, 4 unread"), \`current\` (an id), \`onNavigate\`, \`footer\` (one more destination of the same shape, drawn after the list with the same look: pinned to the foot of the rail below a rule, or as the bar's trailing share after a rule; current when \`current\` is its id and routed like the items, inside the landmark but outside the list, so the list counts only the main destinations; last in focus order; its \`id\` and \`href\` must differ from every item's; on the bar it takes one of the three to five shares), \`footerMenu\` (\`Menu.Item\` and \`Menu.Section\` elements: the footer becomes a button with the same look that opens a kit menu of commands, such as the reader's account with Sign out; announced as a menu button with \`aria-expanded\`, never current, its \`href\` unused, and outside \`onNavigate\`), \`onFooterAction\` (the chosen menu item's id), \`className\`; \`NavigationRail\` also takes \`header\`, content above the destinations (a wordmark or a menu button) on the rail's container and padding, first in focus order and never a destination.

**Classes:** \`kit-navigation\`, \`kit-navigation__header\`, \`kit-navigation__list\`, \`kit-navigation__entry\`, \`kit-navigation__item\`, \`kit-navigation__indicator\`, \`kit-navigation__badge\` (\`[data-dot]\` without a count), \`kit-navigation__label\`, \`kit-navigation__footer\` (holds the footer's \`kit-navigation__item\`; its rule is \`::before\`). A kit \`Avatar\` as an icon is drawn at the icon size.

**State hooks:** root \`[data-layout]\` (\`bar\` | \`rail\`), \`[data-labels="hidden"]\` (the bar shows icons only); item \`[data-current]\`, \`[data-hovered]\`, \`[data-pressed]\`, \`[data-focus-visible]\`; a footer menu button also \`[aria-expanded]\`, drawn pressed while its menu is open.

**Custom properties:** \`--kit-comp-navigation-container\`, \`--kit-comp-navigation-label\`, \`--kit-comp-navigation-icon\`, \`--kit-comp-navigation-current-indicator\`, \`--kit-comp-navigation-current-icon\`, \`--kit-comp-navigation-current-label\`, \`--kit-comp-navigation-current-weight\`, \`--kit-comp-navigation-shape\`, \`--kit-comp-navigation-indicator-width\`, \`--kit-comp-navigation-indicator-height\`, \`--kit-comp-navigation-icon-size\`, \`--kit-comp-navigation-gap\`, \`--kit-comp-navigation-item-padding-block\`, \`--kit-comp-navigation-bar-padding-block\`, \`--kit-comp-navigation-rail-width\`, \`--kit-comp-navigation-rail-gap\`, \`--kit-comp-navigation-rail-padding-block\`, \`--kit-comp-navigation-footer-divider\`, \`--kit-comp-navigation-footer-divider-width\`, \`--kit-comp-navigation-footer-divider-inset\`, \`--kit-comp-navigation-label-*\`, \`--kit-comp-navigation-badge-container\`, \`--kit-comp-navigation-badge-label\`, \`--kit-comp-navigation-badge-dot-size\`, \`--kit-comp-navigation-badge-height\`, \`--kit-comp-navigation-badge-padding-inline\`, \`--kit-comp-navigation-badge-*\` (type).
`;

const items: Destination[] = [
  { id: 'home', label: 'Home', icon: <Icon name="home" />, href: '#home' },
  { id: 'library', label: 'Library', icon: <Icon name="menuBook" />, href: '#library' },
  { id: 'search', label: 'Search', icon: <Icon name="search" />, href: '#search' },
  { id: 'profile', label: 'Profile', icon: <Icon name="person" />, href: '#profile' },
];

function Routed({ layout }: { layout: 'bar' | 'rail' }) {
  const [current, setCurrent] = useState('home');
  const Navigation = layout === 'bar' ? NavigationBar : NavigationRail;
  return <Navigation label="Main" items={items} current={current} onNavigate={setCurrent} />;
}

const meta = {
  title: 'Components/Navigation',
  component: NavigationBar,
  tags: ['autodocs'],
  args: { label: 'Main', items, current: 'home' },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof NavigationBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bar: Story = {
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    await expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  },
};

const fiveLong: Destination[] = [
  { id: 'overview', label: 'Overview', icon: <Icon name="home" />, href: '#overview' },
  { id: 'schedule', label: 'Schedule', icon: <Icon name="menuBook" />, href: '#schedule' },
  { id: 'receipts', label: 'Receipts', icon: <Icon name="search" />, href: '#receipts' },
  { id: 'documents', label: 'Documents', icon: <Icon name="person" />, href: '#documents' },
  { id: 'locations', label: 'Locations', icon: <Icon name="home" />, href: '#locations' },
];

/** Five long labels; the visual suite opens it at phone width with 200% text, where they shrink to fit their shares or, when even that fails, the bar shows icons only. */
export const BarFiveLong: Story = { args: { items: fiveLong, current: 'schedule' }, render: (args) => <NavigationBar {...args} /> };

const fiveWords: Destination[] = [
  { id: 'calendar', label: 'Calendar', icon: <Icon name="home" />, href: '#calendar' },
  { id: 'expenses', label: 'Expenses', icon: <Icon name="menuBook" />, href: '#expenses' },
  { id: 'timesheets', label: 'Timesheets', icon: <Icon name="search" />, href: '#timesheets' },
  { id: 'locations', label: 'Locations', icon: <Icon name="settings" />, href: '#locations' },
  { id: 'profile', label: 'Profile', icon: <Icon name="person" />, href: '#profile' },
];

/** Doubles the root font size while the story is shown, as a reader's 200% text setting does. */
function TwiceTheText({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const before = root.style.fontSize;
    root.style.fontSize = '200%';
    return () => {
      root.style.fontSize = before;
    };
  }, []);
  return <div style={{ inlineSize: '412px', maxInlineSize: '100%' }}>{children}</div>;
}

/** The lines a word of a text node is drawn on: one when it does not break inside. */
function linesOfWords(label: Element) {
  const text = label.firstChild;
  if (!text?.textContent) return [];
  return [...text.textContent.matchAll(/\S+/g)].map((match) => {
    const range = document.createRange();
    range.setStart(text, match.index);
    range.setEnd(text, match.index + match[0].length);
    const rects = [...(range.getClientRects?.() ?? [])].filter((rect) => rect.width > 0);
    return { word: match[0], lines: new Set(rects.map((rect) => Math.round(rect.top))).size };
  });
}

/**
 * Five one-word labels in a 412px phone at 200% text: the bar shrinks every label by one factor so
 * its widest word fits its share, never below the 100% text size, and no word breaks inside.
 */
export const BarAt200PercentText: Story = {
  args: { items: fiveWords, current: 'calendar' },
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <TwiceTheText><Story /></TwiceTheText>],
  render: (args) => <NavigationBar {...args} />,
  play: async ({ canvasElement }) => {
    const labels = [...canvasElement.querySelectorAll('.kit-navigation__label')];
    await expect(labels).toHaveLength(5);
    await waitFor(() => {
      for (const label of labels) for (const { word, lines } of linesOfWords(label)) expect(lines, word).toBeLessThanOrEqual(1);
    });
  },
};

const fiveEightLetter: Destination[] = [
  { id: 'overview', label: 'Overview', icon: <Icon name="home" />, href: '#overview' },
  { id: 'bookings', label: 'Bookings', icon: <Icon name="menuBook" />, href: '#bookings' },
  { id: 'messages', label: 'Messages', icon: <Icon name="search" />, href: '#messages' },
  { id: 'calendar', label: 'Calendar', icon: <Icon name="settings" />, href: '#calendar' },
  { id: 'settings', label: 'Settings', icon: <Icon name="person" />, href: '#settings' },
];

/**
 * Five eight-letter labels in 201px, a phone zoomed to 200%: no word fits a share even at the 100%
 * text size, so the bar shows icons only, every label still the link's name, and keeps 24px targets.
 */
export const BarNarrowPhone: Story = {
  args: { items: fiveEightLetter, current: 'bookings' },
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div style={{ inlineSize: '201px', maxInlineSize: '100%' }}><Story /></div>],
  render: (args) => <NavigationBar {...args} />,
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    for (const { label } of fiveEightLetter) await expect(within(nav).getByRole('link', { name: label })).toBeInTheDocument();
    await expect(within(nav).getByRole('link', { name: 'Bookings' })).toHaveAttribute('aria-current', 'page');
    await waitFor(() => {
      if (nav.dataset.labels === 'hidden') return;
      for (const label of nav.querySelectorAll('.kit-navigation__label')) for (const { word, lines } of linesOfWords(label)) expect(lines, word).toBeLessThanOrEqual(1);
    });
  },
};

export const Rail: Story = { render: (args) => <NavigationRail {...args} /> };

/** \`header\` sits above the destinations, on the rail's container, before them in focus order. */
export const RailWithHeader: Story = {
  render: (args) => <NavigationRail {...args} header={<IconButton icon={<Icon name="menu" />} label="Open menu" />} />,
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    await userEvent.tab();
    await expect(within(nav).getByRole('button', { name: 'Open menu' })).toHaveFocus();
    await userEvent.tab();
    await expect(within(nav).getByRole('link', { name: 'Home' })).toHaveFocus();
  },
};

export const ClientRouting: Story = {
  render: () => <Routed layout="bar" />,
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('link', { name: 'Search' }));
    await expect(canvas.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  },
};

const badged: Destination[] = [
  { id: 'home', label: 'Home', icon: <Icon name="home" />, href: '#home' },
  { id: 'library', label: 'Library', icon: <Icon name="menuBook" />, href: '#library', badge: { label: 'new' } },
  { id: 'search', label: 'Search', icon: <Icon name="search" />, href: '#search', badge: { count: 4, label: '4 unread' } },
  { id: 'profile', label: 'Profile', icon: <Icon name="person" />, href: '#profile', badge: { count: 1200, label: '1,200 unread' } },
];

export const Badges: Story = {
  args: { items: badged },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    await expect(within(nav).getByRole('link', { name: 'Search, 4 unread' })).toBeVisible();
    await expect(within(nav).getByRole('link', { name: 'Library, new' })).toBeVisible();
  },
};

const footer: Destination = { id: 'you', label: 'You', icon: <Avatar initials="A" />, href: '#you' };

/** \`footer\` sits at the foot of the rail below a rule, after the destinations in focus order; the rail here fills a tall column. */
export const RailWithFooter: Story = {
  args: { footer, onNavigate: fn() },
  decorators: [(Story) => <div style={{ display: 'flex', blockSize: '32rem' }}><Story /></div>],
  render: (args) => <NavigationRail {...args} header={<IconButton icon={<Icon name="menu" />} label="Open menu" />} />,
  play: async ({ args, canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    const you = within(nav).getByRole('link', { name: 'You' });
    await expect(within(nav).getAllByRole('listitem')).toHaveLength(items.length);
    await expect(within(nav).getByRole('list')).not.toContainElement(you);
    await expect(you).not.toHaveAttribute('aria-current');
    await userEvent.click(you);
    await expect(args.onNavigate).toHaveBeenCalledWith('you');
  },
};

/** On the bar the footer takes the trailing share after a rule; current here, so it is \`aria-current="page"\`. */
export const BarWithFooter: Story = {
  args: { footer, current: 'you', onNavigate: fn() },
  decorators: [(Story) => <div className="kit-showcase__field"><Story /></div>],
  play: async ({ args, canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    await expect(within(nav).getByRole('link', { name: 'You' })).toHaveAttribute('aria-current', 'page');
    await expect(within(nav).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    await userEvent.click(within(nav).getByRole('link', { name: 'You' }));
    await expect(args.onNavigate).toHaveBeenCalledWith('you');
  },
};

/** \`description\` on an item and on the footer: read after the link's name, never shown; a badge still joins the name. */
export const Descriptions: Story = {
  args: {
    items: items.map((item) =>
      item.id === 'home' ? { ...item, description: 'Latest activity' } : item.id === 'library' ? { ...item, badge: { count: 2, label: '2 new' }, description: 'Saved reading' } : item,
    ),
    footer: { ...footer, description: 'Your progress and settings' },
    current: 'you',
  },
  decorators: [(Story) => <div style={{ display: 'flex', blockSize: '32rem' }}><Story /></div>],
  render: (args) => <NavigationRail {...args} />,
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    await expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAccessibleDescription('Latest activity');
    await expect(within(nav).getByRole('link', { name: 'Library, 2 new' })).toHaveAccessibleDescription('Saved reading');
    const you = within(nav).getByRole('link', { name: 'You' });
    await expect(you).toHaveAccessibleDescription('Your progress and settings');
    await expect(you).toHaveAttribute('aria-current', 'page');
  },
};

/** Four long labels and a long footer; the visual suite opens it at phone width with 200% text, five equal shares. */
export const BarFooterLong: Story = {
  args: { items: fiveLong.slice(0, 4), current: 'schedule', footer: { ...footer, label: 'Your account' } },
  render: (args) => <NavigationBar {...args} />,
};

const accountMenu = (
  <Menu.Section title="ada@example.com">
    <Menu.Item id="settings">Settings</Menu.Item>
    <Menu.Item id="sign-out">Sign out</Menu.Item>
  </Menu.Section>
);

/** \`footerMenu\` makes the footer the reader's account: a menu button with the destination look that opens commands, such as Sign out (which the app submits as a form). */
export const RailWithFooterMenu: Story = {
  args: { footer: { ...footer, label: 'Ada', description: 'Your account' }, footerMenu: accountMenu, onFooterAction: fn(), onNavigate: fn() },
  decorators: [(Story) => <div style={{ display: 'flex', blockSize: '32rem' }}><Story /></div>],
  render: (args) => <NavigationRail {...args} />,
  play: async ({ args, canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
    const ada = within(nav).getByRole('button', { name: 'Ada' });
    await expect(ada).toHaveAttribute('aria-haspopup', 'true');
    await userEvent.click(ada);
    await expect(ada).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(await within(document.body).findByRole('menuitem', { name: 'Sign out' }));
    await expect(args.onFooterAction).toHaveBeenCalledWith('sign-out');
    await expect(args.onNavigate).not.toHaveBeenCalled();
  },
};

/** The account menu on the bar, as its trailing share at the foot of the window, so its menu opens upward; the visual suite also opens it at phone width with 200% text. */
export const BarWithFooterMenu: Story = {
  args: { items: fiveLong.slice(0, 4), current: 'schedule', footer: { ...footer, label: 'Your account' }, footerMenu: accountMenu, onFooterAction: fn() },
  decorators: [(Story) => <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', minBlockSize: '100vh' }}><Story /></div>],
  render: (args) => <NavigationBar {...args} />,
};
