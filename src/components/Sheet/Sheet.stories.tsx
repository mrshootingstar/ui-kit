import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { iconPath, iconViewBox, type IconName } from '../../icons';
import { Icon } from '../../stories/icons';
import { Button } from '../Button';
import { Icon as KitIcon } from '../Icon';
import { IconButton } from '../IconButton';
import { TextArea, TextField } from '../TextField';
import { Sheet } from './Sheet';

const docs = `
A modal sheet (React Aria \`ModalOverlay\`, \`Modal\`, \`Dialog\` and \`Heading\`): a bottom sheet across a narrow window, and a side sheet at the inline end of a window at least 600px wide, with the screen behind still visible. A header holds the title and an optional close action; the body scrolls; an optional action row stays pinned at the bottom, its last action (the primary one) at the far end. Focus moves in, stays inside and returns to the trigger; Escape closes it unless \`isKeyboardDismissDisabled\`, and a press on the scrim closes it unless \`isDismissable={false}\`. A kit \`Button\` or \`IconButton\` with \`slot="close"\` closes it. Confirming unsaved changes is the caller's job: control it with \`isOpen\` and \`onOpenChange\`. It portals into the theme boundary it is placed in. At 200% text it stays inside the window and never scrolls sideways.

**Props:** \`title\` (required), \`size\` (\`default\`, \`full\`, \`viewport\`), \`pinned\`, \`headerActions\`, \`closeAction\`, \`actions\`, \`children\`, \`className\`, \`isOpen\`, \`defaultOpen\`, \`onOpenChange\`, \`isDismissable\` (default \`true\`), \`isKeyboardDismissDisabled\`, \`ref\` (the scrim). \`Sheet.Trigger\` pairs it with its button.

**Classes:** \`kit-sheet__anchor\`, \`kit-sheet__scrim\`, \`kit-sheet\`, \`kit-sheet__surface\`, \`kit-sheet__header\`, \`kit-sheet__title\`, \`kit-sheet__header-actions\`, \`kit-sheet__close\`, \`kit-sheet__content\`, \`kit-sheet__actions\`.

**State hooks:** scrim and sheet \`[data-entering]\`, \`[data-exiting]\`.

**Custom properties:** \`--kit-comp-sheet-container\`, \`--kit-comp-sheet-title\`, \`--kit-comp-sheet-supporting\`, \`--kit-comp-sheet-divider\`, \`--kit-comp-sheet-divider-width\`, \`--kit-comp-sheet-scrim\`, \`--kit-comp-sheet-scrim-opacity\`, \`--kit-comp-sheet-elevation\`, \`--kit-comp-sheet-shape\`, \`--kit-comp-sheet-layer\`, \`--kit-comp-sheet-side-width\` (side sheet), \`--kit-comp-sheet-bottom-offset\` (space above a bottom sheet; \`0\` lets it reach the full height), \`--kit-comp-sheet-viewport-margin\` (viewport sheet), \`--kit-comp-sheet-padding\`, \`--kit-comp-sheet-close-padding\`, \`--kit-comp-sheet-gap\`, \`--kit-comp-sheet-header-gap\`, \`--kit-comp-sheet-actions-gap\`, \`--kit-comp-sheet-title-*\`, \`--kit-comp-sheet-supporting-*\`.

**Full and pinned:** \`size="full"\` fills a narrow window from top to bottom with no corners (token \`--kit-comp-sheet-full-shape\`); a wider window keeps the full-height side sheet. \`pinned\` is a block under the title, such as a search field or a row of actions, that stays while the body scrolls (class \`kit-sheet__pinned\`). Hook \`[data-size]\` on \`kit-sheet\`.

**Viewport:** \`size="viewport"\` is a reading modal for a page or a document: on a window at least 600px wide it covers the window less \`--kit-comp-sheet-viewport-margin\` (24px) on every side, every corner rounded, and fades in with the scrim; a narrower window gets the whole window, as \`full\`. \`headerActions\` puts actions in the header row between the title and the close action, such as zoom out, zoom in and fit width (the \`zoom_out\`, \`zoom_in\` and \`remove\` glyphs ship in \`ui-kit/icons\`); on a narrow row they wrap under the title, at the end. The body scrolls, and is a tab stop so the keyboard can scroll a picture with nothing focusable in it; Escape, a scrim press and focus return work as for every sheet. Keep the open state in the URL or the router if Back should close it.
`;

const fields = (
  <div className="kit-showcase__stack">
    <TextField label="Name" defaultValue="Placeholder item" />
    <TextField label="Reference" />
    <TextArea label="Notes" />
  </div>
);

const meta = {
  title: 'Components/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  args: {
    title: 'Edit item',
    closeAction: <IconButton slot="close" icon={<Icon name="close" />} label="Close" />,
    children: fields,
    actions: (
      <>
        <Button variant="text" slot="close">
          Cancel
        </Button>
        <Button slot="close">Save</Button>
      </>
    ),
  },
  parameters: { docs: { description: { component: docs } } },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithTrigger: Story = {
  render: (args) => (
    <Sheet.Trigger>
      <Button variant="tonal">Edit item</Button>
      <Sheet {...args} />
    </Sheet.Trigger>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Edit item' });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const sheet = await body.findByRole('dialog', { name: 'Edit item' });
    await expect(sheet).toBeVisible();
    await userEvent.click(body.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

export const Open: Story = { args: { defaultOpen: true } };

export const WithoutActions: Story = {
  args: { defaultOpen: true, title: 'Details', actions: undefined, children: <p>Read-only details about the placeholder item.</p> },
};

/** Two text actions at the start and the primary action at the end. */
export const SeveralActions: Story = {
  args: {
    defaultOpen: true,
    actions: (
      <>
        <Button variant="text" slot="close">
          Cancel
        </Button>
        <Button variant="text">Reset</Button>
        <Button slot="close">Save</Button>
      </>
    ),
  },
};

/** Long words and labels; the visual suite opens it at phone width with 200% text, where it must stay inside the window. */
export const LongContent: Story = {
  args: {
    defaultOpen: true,
    title: 'Edit the reservation PLANT-REFERENCE-0123456789-ABCDEFGHIJKLMNOP',
    children: (
      <div className="kit-showcase__stack">
        <p>Reference PLANT-REFERENCE-0123456789-ABCDEFGHIJKLMNOP stays reserved until saved.</p>
        {fields}
        <TextField label="Another field" />
        <TextField label="One more field" />
      </div>
    ),
    actions: (
      <>
        <Button variant="text" slot="close">
          Discard every change
        </Button>
        <Button slot="close">Save the reservation</Button>
      </>
    ),
  },
};

/** The whole phone window, with a search field pinned under the title while the long body scrolls. */
export const FullWithPinned: Story = {
  args: {
    defaultOpen: true,
    size: 'full',
    title: 'Pick from library',
    pinned: <TextField label="Search" />,
    children: (
      <div className="kit-showcase__stack">
        {Array.from({ length: 14 }, (_, index) => (
          <p key={index}>Library item {index + 1}</p>
        ))}
      </div>
    ),
  },
};

const kitIcon = (name: IconName) => <KitIcon glyph={<svg viewBox={iconViewBox} fill="currentColor" focusable="false"><path d={iconPath(name)} /></svg>} />;

/** A tall placeholder page, drawn at the zoom given (100 fits the width). */
function Page({ zoom = 100 }: { zoom?: number }) {
  return (
    <svg role="img" aria-label="Page 27 of the placeholder document" viewBox="0 0 850 2200" style={{ display: 'block', inlineSize: `${zoom}%` }}>
      <rect width="850" height="2200" style={{ fill: 'var(--kit-sys-color-surface-container-lowest)', stroke: 'var(--kit-sys-color-outline)' }} />
      {Array.from({ length: 60 }, (_, line) => (
        <rect key={line} x="80" y={120 + line * 34} width={line % 7 === 6 ? 380 : 690} height="12" style={{ fill: 'var(--kit-sys-color-on-surface-variant)' }} />
      ))}
    </svg>
  );
}

function ZoomActions({ onZoom }: { onZoom?: (change: number | null) => void }) {
  return (
    <>
      <IconButton icon={kitIcon('zoom_out')} label="Zoom out" onPress={() => onZoom?.(-25)} />
      <IconButton icon={kitIcon('zoom_in')} label="Zoom in" onPress={() => onZoom?.(25)} />
      <Button variant="tonal" onPress={() => onZoom?.(null)}>
        Fit width
      </Button>
    </>
  );
}

/** A reading modal: the whole window less its margins, zoom actions in the header, the tall page scrolling in the body. */
export const Viewport: Story = {
  args: { defaultOpen: true, size: 'viewport', title: 'Page 27', headerActions: <ZoomActions />, actions: undefined, children: <Page /> },
};

function PageReader() {
  const [zoom, setZoom] = useState(100);
  return (
    <div className="kit-showcase__stack">
      <TextField label="Verdict note" />
      <Sheet.Trigger>
        <Button variant="tonal">Open page 27</Button>
        <Sheet
          size="viewport"
          title="Page 27"
          headerActions={<ZoomActions onZoom={(change) => setZoom((now) => (change === null ? 100 : Math.min(200, Math.max(50, now + change))))} />}
          closeAction={<IconButton slot="close" icon={<Icon name="close" />} label="Close" />}
        >
          <Page zoom={zoom} />
        </Sheet>
      </Sheet.Trigger>
    </div>
  );
}

/** Opened from a button beside a field: Escape or a scrim press closes it, focus returns to the button, and the field keeps its text. */
export const ViewportWithTrigger: Story = { render: () => <PageReader /> };
