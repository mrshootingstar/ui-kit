import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, fn, waitFor, within } from 'storybook/test';
import { Button } from '../Button';
import { TextArea } from '../TextField';
import { FileButton, FileDrop, type FileDropProps, type FileDropRejection } from '.';

const docs = `
A page region that takes files dropped anywhere on it, built on React Aria \`DropZone\` and \`FileTrigger\`. It wraps the page content (\`children\`) and puts a tonal kit \`Button\` first, which opens the file picker: the keyboard and touch path. While files are dragged over the region, an overlay draws a scrim, a dashed outline and the drop label over it, so the state shows by more than colour. The drop target itself is a visually hidden button named \`label\`: keyboard drag and drop and pasting files (with it focused) go through it, and its focus rings the region.

Dropped, pasted and picked files all pass the same rules: \`accept\` matches MIME types (\`application/pdf\`), wildcards (\`image/*\`) and extensions (\`.pdf\`, by the end of the name, case-insensitive); \`maxSize\` is in bytes and inclusive. The type is checked before the size. Accepted files go to \`onFiles(files)\`, turned-away ones to \`onReject([{ file, reason: 'type' | 'size' }])\`; neither is called with an empty list. Without \`multiple\` only the first file of a drop or pick counts. Folders and dragged text are ignored. It shows no upload list or progress: that is the page's job.

**Props:** \`accept\` (\`string[]\`, absent accepts any type), \`multiple\` (default \`false\`), \`maxSize\` (bytes), \`onFiles\`, \`onReject\`, \`label\` (names the drop target), \`buttonLabel\` (the picker button's text), \`dropLabel\` (the overlay text, defaults to \`label\`), \`children\`, \`actionPlacement\` (\`start\`, the default, puts the button before \`children\`; \`end\` after them, in reading and focus order, such as an editor card whose text comes first; \`none\` renders no button, so the page places a \`FileButton\` inside \`children\` wherever its design wants it, such as first in an actions row after the text: give it the same \`accept\`, \`multiple\`, \`maxSize\`, \`onFiles\` and \`onReject\` so picked files follow the same rules as dropped ones; \`buttonLabel\` and \`buttonVariant\` are then unused, and the region, its gaps and its focus ring keep working), \`layout\` (\`stack\`, the default, or \`inline\`: the button and the content on one line, wrapping when out of room, hook \`[data-layout]\`, token \`--kit-comp-file-drop-inline-gap\`), \`buttonVariant\` (\`tonal\`, the default, or \`filled\` where a tonal button would not stand out, such as on a tinted band), \`className\`, \`ref\` (the region). Translate every label.

**Classes:** \`kit-file-drop\` (the region), \`kit-file-drop__action\` (holds the picker button), \`kit-file-drop__overlay\`, \`kit-file-drop__label\`.

**State hooks:** region \`[data-drop-target]\` (files are over it; shows the overlay), \`[data-focus-visible]\` (the hidden drop target has keyboard focus), \`[data-hovered]\`, \`[data-focused]\`. The button keeps Button's hooks.

**Custom properties:** \`--kit-comp-file-drop-container\` and \`--kit-comp-file-drop-padding\` (the region's own fill and inner space; transparent and 0 by default, alias the fill to a surface-container tier so the region stands off the page), \`--kit-comp-file-drop-gap\`, \`--kit-comp-file-drop-scrim\`, \`--kit-comp-file-drop-scrim-opacity\`, \`--kit-comp-file-drop-outline\`, \`--kit-comp-file-drop-outline-width\`, \`--kit-comp-file-drop-outline-style\`, \`--kit-comp-file-drop-outline-inset\`, \`--kit-comp-file-drop-shape\`, \`--kit-comp-file-drop-label-container\`, \`--kit-comp-file-drop-label\`, \`--kit-comp-file-drop-label-padding-block\`, \`--kit-comp-file-drop-label-padding-inline\`, \`--kit-comp-file-drop-label-elevation\`, \`--kit-comp-file-drop-label-*\` (type, with \`-width\`), \`--kit-comp-file-drop-layer\`. The button uses Button's tonal properties.
`;

const file = (name: string, type: string, size = 10) => new File(['x'.repeat(size)], name, { type });

/** A native file drag as React Aria reads it; test runners have no DataTransfer to build one from. */
const transfer = (files: File[]) => ({
  types: ['Files'],
  items: files.map((item) => ({ kind: 'file', type: item.type, getAsFile: () => item })),
  files,
  getData: () => '',
  dropEffect: 'none',
  effectAllowed: 'all',
});

const reasons: Record<FileDropRejection['reason'], string> = { type: 'not an image or PDF', size: 'larger than 5 MB' };

function UploadPage(props: Partial<FileDropProps>) {
  const [accepted, setAccepted] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  return (
    <FileDrop
      accept={['image/*', 'application/pdf']}
      multiple
      maxSize={5 * 1024 * 1024}
      label="Upload files"
      buttonLabel="Choose files"
      dropLabel="Drop images or PDFs to upload"
      {...props}
      onFiles={(files) => {
        props.onFiles?.(files);
        setAccepted(files.map((item) => item.name));
      }}
      onReject={(rejections) => {
        props.onReject?.(rejections);
        setRejected(rejections.map(({ file: item, reason }) => `${item.name}: ${reasons[reason]}`));
      }}
    >
      <p className="kit-showcase__text">Drop images or PDFs anywhere on this region, or choose them with the button.</p>
      <p className="kit-showcase__text" aria-live="polite">
        Accepted: {accepted.length > 0 ? accepted.join(', ') : 'none'}
      </p>
      <p className="kit-showcase__text" aria-live="polite">
        Rejected: {rejected.length > 0 ? rejected.join('; ') : 'none'}
      </p>
    </FileDrop>
  );
}

const meta = {
  title: 'Components/FileDrop',
  component: FileDrop,
  tags: ['autodocs'],
  args: { label: 'Upload files', buttonLabel: 'Choose files', onFiles: fn(), onReject: fn() },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<FileDropProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <UploadPage onFiles={args.onFiles} onReject={args.onReject} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const zone = canvasElement.querySelector('.kit-file-drop') as HTMLElement;
    const photo = file('photo.png', 'image/png');
    const notes = file('notes.txt', 'text/plain');
    const dataTransfer = transfer([photo, notes]);
    fireEvent.dragEnter(zone, { dataTransfer });
    await expect(zone).toHaveAttribute('data-drop-target', 'true');
    fireEvent.drop(zone, { dataTransfer });
    await waitFor(() => expect(args.onFiles).toHaveBeenCalledWith([photo]));
    await expect(args.onReject).toHaveBeenCalledWith([{ file: notes, reason: 'type' }]);
    await expect(canvas.getByText('Rejected: notes.txt: not an image or PDF')).toBeInTheDocument();
    await expect(zone).not.toHaveAttribute('data-drop-target');
  },
};

/** \`actionPlacement="end"\`: the whole card takes drops, text field included, and the button follows the content. */
export const ActionAtEnd: Story = {
  args: { label: 'Photos or video', buttonLabel: 'Add photo or video', dropLabel: 'Drop to add', actionPlacement: 'end', multiple: true },
  render: (args) => (
    <FileDrop {...args}>
      <TextArea label="Text" />
    </FileDrop>
  ),
  play: async ({ canvasElement }) => {
    const zone = canvasElement.querySelector('.kit-file-drop') as HTMLElement;
    const field = within(zone).getByRole('textbox', { name: 'Text' });
    const button = within(zone).getByRole('button', { name: 'Add photo or video' });
    await expect(field.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  },
};

/** \`actionPlacement="none"\`: the region renders no button; the page puts a \`FileButton\` first in its own actions row after the text, with the same rules. The whole region, gaps included, still takes drops. */
export const PagePlacedButton: Story = {
  args: { label: 'Photos or video', buttonLabel: 'Add photo or video', dropLabel: 'Drop to add', actionPlacement: 'none', multiple: true, accept: ['image/*', 'video/*'] },
  render: (args) => (
    <FileDrop {...args}>
      <TextArea label="Text" />
      <div className="kit-showcase__row">
        <FileButton accept={args.accept} multiple={args.multiple} maxSize={args.maxSize} onFiles={args.onFiles} onReject={args.onReject}>
          Add photo or video
        </FileButton>
        <Button variant="tonal">From your library</Button>
      </div>
    </FileDrop>
  ),
  play: async ({ canvasElement }) => {
    const zone = canvasElement.querySelector('.kit-file-drop') as HTMLElement;
    await expect(zone.querySelector('.kit-file-drop__action')).toBeNull();
    const row = within(zone).getByRole('button', { name: 'Add photo or video' }).parentElement!;
    await expect(row.firstElementChild).toHaveTextContent('Add photo or video');
  },
};

/** A compact upload row on a tinted band: the filled button and a one-line hint on one line. */
export const InlineOnABand: Story = {
  args: { label: 'Upload media', buttonLabel: 'Upload', dropLabel: 'Drop to upload', layout: 'inline', buttonVariant: 'filled', multiple: true },
  decorators: [(Story) => <div className="kit-showcase__band"><Story /></div>],
  render: (args) => (
    <FileDrop {...args}>
      <span className="kit-showcase__text">Photos or videos, up to 2 GB</span>
    </FileDrop>
  ),
};

/** One file at a time: the picker takes one, and a drop counts only its first file. */
export const Single: Story = {
  render: (args) => <UploadPage multiple={false} buttonLabel="Choose a file" onFiles={args.onFiles} onReject={args.onReject} />,
};

/** The drag-over state painted through `[data-drop-target]`, without a drag. */
export const DragOver: Story = {
  render: () => (
    <div className="kit-file-drop" data-drop-target="true" aria-hidden="true">
      <p className="kit-showcase__text">Page content under the overlay.</p>
      <p className="kit-showcase__text">More page content.</p>
      <div className="kit-file-drop__overlay">
        <span className="kit-file-drop__label">Drop images or PDFs to upload</span>
      </div>
    </div>
  ),
};

/** `FileButton`: one header button that opens the picker and applies the same type and size rules, with no drop region. */
export const AButtonAlone: Story = {
  render: (args) => (
    <FileButton variant="filled" accept={['image/*', '.pdf']} maxSize={10_000_000} multiple onFiles={args.onFiles} onReject={args.onReject}>
      Upload
    </FileButton>
  ),
};

