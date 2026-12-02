import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { ClipboardPort, Scheduler } from '../../ports';
import { CodeBlock } from './CodeBlock';
import { codeLines, CodeBlockView, copiedDuration, type CodeBlockViewProps } from './parts/CodeBlockView';

const request = 'POST /items\nContent-Type: application/json\n\n{ "name": "Example" }\n';

/** A fake scheduler: time moves only when the test advances it. */
function fakeScheduler() {
  let now = 0;
  let tasks: Array<{ at: number; run: () => void }> = [];
  const scheduler: Scheduler = {
    after: (ms, run) => {
      const task = { at: now + ms, run };
      tasks.push(task);
      return () => {
        tasks = tasks.filter((other) => other !== task);
      };
    },
  };
  const advance = (ms: number) =>
    act(() => {
      now += ms;
      for (const task of tasks.filter((each) => each.at <= now)) {
        tasks = tasks.filter((other) => other !== task);
        task.run();
      }
    });
  return { scheduler, advance, pending: () => tasks.length };
}

function renderView(props: Partial<CodeBlockViewProps> = {}) {
  const clipboard: ClipboardPort = { writeText: vi.fn(() => Promise.resolve()) };
  const time = fakeScheduler();
  const view = render(
    <CodeBlockView code={request} label="Request example" wrap={false} copyLabel="Copy" copiedLabel="Copied" clipboard={clipboard} scheduler={time.scheduler} {...props} />,
  );
  return { ...view, clipboard, ...time };
}

describe('codeLines', () => {
  it('splits on any line break and drops one final break', () => {
    expect(codeLines('a\r\nb\n\nc\n')).toEqual(['a', 'b', '', 'c']);
    expect(codeLines('one')).toEqual(['one']);
    expect(codeLines('')).toEqual(['']);
  });
});

describe('CodeBlock', () => {
  it('shows the code in a named, focusable group that scrolls sideways, and merges the caller class', () => {
    const { container } = render(<CodeBlock code="npm install" label="Install command" language="Shell" className="extra" />);
    const root = container.querySelector('.kit-code-block');
    expect(root).toHaveClass('extra');
    expect(root).not.toHaveAttribute('data-wrap');
    const region = screen.getByRole('group', { name: 'Install command' });
    expect(region).toHaveClass('kit-code-block__pre');
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region.querySelector('code')).toHaveTextContent('npm install');
    expect(region.querySelector('code')).toHaveAttribute('data-language', 'Shell');
    expect(container.querySelector('.kit-code-block__language')).toHaveTextContent('Shell');
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
  });

  it('wraps on request; a wrapped block does not scroll, so it takes no tab stop', () => {
    const { container } = render(<CodeBlock code="npm install" label="Install command" wrap />);
    expect(container.querySelector('.kit-code-block')).toHaveAttribute('data-wrap', 'true');
    expect(screen.getByRole('group', { name: 'Install command' })).not.toHaveAttribute('tabindex');
  });

  it('leaves out the language tag when there is no language', () => {
    const { container } = render(<CodeBlock code="npm install" label="Install command" />);
    expect(container.querySelector('.kit-code-block__language')).toBeNull();
  });

  it('keeps the text and line breaks, and marks the highlighted lines', () => {
    const { container } = renderView({ highlightLines: [2, 3] });
    const lines = [...container.querySelectorAll('.kit-code-block__line')];
    expect(lines.map((line) => line.textContent)).toEqual(['POST /items', 'Content-Type: application/json', '', '{ "name": "Example" }']);
    expect(lines.map((line) => line.hasAttribute('data-highlighted'))).toEqual([false, true, true, false]);
    expect(container.querySelector('code')?.textContent).toBe(request.trimEnd());
  });

  it('copies the code as given, switches the label, announces it once and goes back after the delay', async () => {
    const user = userEvent.setup();
    const { container, clipboard, advance } = renderView();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(clipboard.writeText).toHaveBeenCalledWith(request);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(status).toHaveTextContent('Copied');
    expect(container.querySelector('.kit-code-block')).toHaveAttribute('data-copied', 'true');

    advance(copiedDuration - 1);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    advance(1);
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    expect(status).toBeEmptyDOMElement();
    expect(container.querySelector('.kit-code-block')).not.toHaveAttribute('data-copied');
  });

  it('restarts the delay on a second copy', async () => {
    const user = userEvent.setup();
    const { advance, pending } = renderView();
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    advance(copiedDuration / 2);
    await user.click(screen.getByRole('button', { name: 'Copied' }));
    expect(pending()).toBe(1);
    advance(copiedDuration / 2);
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument();
    advance(copiedDuration / 2);
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
  });

  it('stays in the resting state when the platform refuses the copy', async () => {
    const user = userEvent.setup();
    renderView({ clipboard: { writeText: () => Promise.reject(new Error('denied')) } });
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('cancels the pending reset when it unmounts', async () => {
    const user = userEvent.setup();
    const { unmount, pending } = renderView();
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(pending()).toBe(1);
    unmount();
    expect(pending()).toBe(0);
  });

  it('copies through the browser clipboard in the public component', async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText');
    render(<CodeBlock code="npm install" label="Install command" copyLabel="Copy code" copiedLabel="Code copied" />);
    await user.click(screen.getByRole('button', { name: 'Copy code' }));
    expect(writeText).toHaveBeenCalledWith('npm install');
    expect(screen.getByRole('button', { name: 'Code copied' })).toBeInTheDocument();
  });
});
