import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { CodeBlock, type CodeBlockProps } from './CodeBlock';

const docs = `
Code or data in mono type on a surface-container tier with the house corner: a one-line command, a multi-line request, a long JSON result. **No syntax colouring:** the kit draws plain text only; \`language\` is a visible tag, not a highlighter.

**Copy:** a text Button in the header copies \`code\` exactly as given (through the clipboard port; the public component uses \`navigator.clipboard.writeText\`). A text button rather than an icon button: its words show the state change ("Copy" → "Copied") without colour, and the core ships no icon set. After a copy the button reads \`copiedLabel\` for \`copiedDuration\` (2000 ms) and an always-mounted, visually hidden polite status announces it once; a second copy restarts the time. If the platform refuses, nothing changes and the code stays selectable.

**Wrap or scroll:** by default lines keep their length and the block scrolls sideways inside itself, never the page; the code is then a focusable group named by \`label\`, so keyboard users can scroll it with the arrow keys. \`wrap\` wraps long lines instead and drops the tab stop.

**Highlighted lines:** \`highlightLines\` (counted from 1) marks lines with a start-edge bar as well as a tint, across the full scroll width.

**Props:** \`code\`, \`label\` (names the code group, such as "Request example"), \`language\`, \`wrap\` (default \`false\`), \`highlightLines\`, \`copyLabel\` (default "Copy"), \`copiedLabel\` (default "Copied"), \`className\`, \`ref\`. Translate the labels. Export: \`copiedDuration\`.

**Classes:** \`kit-code-block\`, \`kit-code-block__header\`, \`kit-code-block__language\`, \`kit-code-block__copy\` (a kit Button), \`kit-code-block__pre\`, \`kit-code-block__code\`, \`kit-code-block__line\`, \`kit-code-block__status\`.

**State hooks:** root \`[data-wrap]\`, \`[data-copied]\` (while the copied label shows); code \`[data-language]\`; line \`[data-highlighted]\`.

**Custom properties:** \`--kit-comp-code-block-container\`, \`--kit-comp-code-block-label\`, \`--kit-comp-code-block-shape\`, \`--kit-comp-code-block-padding\`, \`--kit-comp-code-block-header-gap\`, \`--kit-comp-code-block-header-padding\`, \`--kit-comp-code-block-code-*\` (font, size, weight, line-height), \`--kit-comp-code-block-language-container\`, \`--kit-comp-code-block-language-label\`, \`--kit-comp-code-block-language-shape\`, \`--kit-comp-code-block-language-padding-inline\`, \`--kit-comp-code-block-language-*\` (type), \`--kit-comp-code-block-highlight-container\`, \`--kit-comp-code-block-highlight-label\`, \`--kit-comp-code-block-highlight-bar\`, \`--kit-comp-code-block-highlight-bar-width\`.
`;

const request = `POST /api/items HTTP/1.1
Content-Type: application/json

{ "name": "Example item", "quantity": 2 }`;

const result = JSON.stringify(
  {
    id: 'item-0001',
    name: 'Example item',
    description: 'A placeholder description that runs long enough to need a horizontal scroll at most widths.',
    quantity: 2,
    tags: ['first', 'second', 'third'],
    created: '2026-01-01T00:00:00Z',
  },
  null,
  2,
);

const meta = {
  title: 'Components/CodeBlock',
  component: CodeBlock,
  tags: ['autodocs'],
  args: { code: 'npm install example-package', label: 'Install command', language: 'Shell' },
  parameters: { docs: { description: { component: docs } } },
  decorators: [(Story) => <div className="kit-showcase__stack"><Story /></div>],
} satisfies Meta<CodeBlockProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneLine: Story = {
  // Test runners without a clipboard (jsdom) get a stand-in; a real browser keeps its own.
  beforeEach: () => {
    if (navigator.clipboard) return;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.resolve() } });
    return () => {
      Reflect.deleteProperty(navigator, 'clipboard');
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Copy' }));
    await expect(await canvas.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    await expect(canvas.getByRole('status')).toHaveTextContent('Copied');
  },
};

/** Lines 3 and 4 marked with a bar and a tint. */
export const Highlighted: Story = { args: { code: request, label: 'Request example', language: 'HTTP', highlightLines: [3, 4] } };

/** Long lines scroll sideways inside the block; the code group takes focus so the keyboard can scroll it. */
export const Scrolling: Story = { args: { code: result, label: 'Result', language: 'JSON', highlightLines: [4] } };

export const Wrapped: Story = { args: { code: result, label: 'Result', language: 'JSON', wrap: true, highlightLines: [4] } };

export const NoLanguage: Story = { args: { code: 'npm run build', label: 'Build command', language: undefined } };
