import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { browserFocus } from '../../adapters';
import type { Clock, Scheduler } from '../../ports';
import { Dialog } from '../Dialog';
import { SnackbarHostView } from './parts/SnackbarHostView';
import { useSnackbar, type SnackbarMessage } from './Snackbar';

function Trigger({ message }: { message: SnackbarMessage }) {
  const snackbar = useSnackbar();
  return (
    <button type="button" onClick={() => snackbar.show(message)}>
      Show
    </button>
  );
}

/** Three triggers: two messages with an Undo action, one without. */
function Replace() {
  const snackbar = useSnackbar();
  const undo = { label: 'Undo', onPress: () => {} };
  return (
    <>
      <button type="button" onClick={() => snackbar.show({ label: 'Deleted', action: undo })}>
        Delete
      </button>
      <button type="button" onClick={() => snackbar.show({ label: 'Archived', action: undo })}>
        Archive
      </button>
      <button type="button" onClick={() => snackbar.show({ label: 'Saved' })}>
        Save
      </button>
    </>
  );
}

/** A fake clock and scheduler: time moves only when the test advances it. */
function fakeTime() {
  let now = 0;
  let tasks: Array<{ at: number; run: () => void }> = [];
  const clock: Clock = { now: () => now };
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
  return { clock, scheduler, advance };
}

let advance: (ms: number) => void;

function setup(message: SnackbarMessage) {
  const time = fakeTime();
  advance = time.advance;
  const user = userEvent.setup();
  render(
    <SnackbarHostView className="extra" closeLabel="Dismiss" clock={time.clock} scheduler={time.scheduler} focus={browserFocus}>
      <Trigger message={message} />
    </SnackbarHostView>,
  );
  return user;
}

const status = () => screen.getByRole('status');

describe('Snackbar', () => {
  it('announces its text in a status region without taking focus', async () => {
    const user = setup({ label: 'Saved' });
    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(status()).toHaveTextContent('Saved');
    expect(status().parentElement).toHaveClass('kit-snackbar', 'extra');
    expect(status().parentElement).toHaveAttribute('data-open', 'true');
    expect(screen.getByRole('button', { name: 'Show' })).toHaveFocus();
  });

  it('closes after its time, kept within 4 to 10 seconds', async () => {
    const user = setup({ label: 'Saved', durationMs: 1000 });
    await user.click(screen.getByRole('button', { name: 'Show' }));
    advance(3900);
    expect(status()).toHaveTextContent('Saved');
    advance(200);
    expect(status()).toBeEmptyDOMElement();
  });

  it('pauses its time while hovered', async () => {
    const user = setup({ label: 'Saved' });
    await user.click(screen.getByRole('button', { name: 'Show' }));
    const snackbar = status().parentElement!;
    fireEvent.pointerEnter(snackbar);
    advance(20_000);
    expect(status()).toHaveTextContent('Saved');
    fireEvent.pointerLeave(snackbar);
    advance(6100);
    expect(status()).toBeEmptyDOMElement();
  });

  it('runs its one action, closes and returns focus to where it came from', async () => {
    const onPress = vi.fn();
    const user = setup({ label: 'Deleted', action: { label: 'Undo', onPress } });
    const show = screen.getByRole('button', { name: 'Show' });
    await user.click(show);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(status()).toBeEmptyDOMElement();
    expect(show).toHaveFocus();
  });

  it('closes on Escape while focused', async () => {
    const user = setup({ label: 'Deleted', action: { label: 'Undo', onPress: () => {} } });
    await user.click(screen.getByRole('button', { name: 'Show' }));
    await user.tab();
    await user.keyboard('{Escape}');
    expect(status()).toBeEmptyDOMElement();
  });

  it('stays until closed when persistent, with a named close button', async () => {
    const user = setup({ label: 'Offline', durationMs: null });
    await user.click(screen.getByRole('button', { name: 'Show' }));
    advance(60_000);
    expect(status()).toHaveTextContent('Offline');
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(status()).toBeEmptyDOMElement();
  });

  it('shows one at a time: a newer message replaces the shown one with its own time', async () => {
    const user = setup({ label: 'Saved' });
    await user.click(screen.getByRole('button', { name: 'Show' }));
    advance(5000);
    await user.click(screen.getByRole('button', { name: 'Show' }));
    advance(5000);
    expect(status()).toHaveTextContent('Saved');
    expect(screen.getAllByRole('status')).toHaveLength(1);
  });

  it('keeps focus on the action when a newer message replaces the shown one', async () => {
    const time = fakeTime();
    const user = userEvent.setup();
    render(
      <SnackbarHostView closeLabel="Dismiss" clock={time.clock} scheduler={time.scheduler} focus={browserFocus}>
        <Replace />
      </SnackbarHostView>,
    );
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const undo = screen.getByRole('button', { name: 'Undo' });
    act(() => undo.focus());
    act(() => screen.getByRole('button', { name: 'Archive' }).click());
    expect(status()).toHaveTextContent('Archived');
    expect(screen.getByRole('button', { name: 'Undo' })).toBe(undo);
    expect(undo).toHaveFocus();
    time.advance(20_000);
    expect(status()).toHaveTextContent('Archived');
  });

  it('returns focus and lets the time run when a replacement drops the focused action', async () => {
    const time = fakeTime();
    const user = userEvent.setup();
    render(
      <SnackbarHostView closeLabel="Dismiss" clock={time.clock} scheduler={time.scheduler} focus={browserFocus}>
        <Replace />
      </SnackbarHostView>,
    );
    const save = screen.getByRole('button', { name: 'Save' });
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    act(() => save.focus());
    await user.tab();
    expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
    act(() => save.click());
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
    expect(save).toHaveFocus();
    time.advance(6000);
    expect(status()).toBeEmptyDOMElement();
  });

  it('needs a host', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Trigger message={{ label: 'x' }} />)).toThrow('SnackbarHost');
  });
});

describe('Snackbar onClose (#202)', () => {
  function Controls() {
    const snackbar = useSnackbar();
    return (
      <>
        <button type="button" onClick={() => snackbar.show({ id: 'offline', label: 'Offline', durationMs: null })}>
          Offline
        </button>
        <button type="button" onClick={() => snackbar.show({ id: 'deleted', label: 'Deleted', action: { label: 'Undo', onPress: () => {} } })}>
          Delete
        </button>
        <button type="button" onClick={() => snackbar.show({ label: 'Saved' })}>
          Save
        </button>
        <button type="button" onClick={() => snackbar.close()}>
          Hide
        </button>
      </>
    );
  }

  function setupClose() {
    const time = fakeTime();
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <SnackbarHostView closeLabel="Dismiss" clock={time.clock} scheduler={time.scheduler} focus={browserFocus} onClose={onClose}>
        <Controls />
      </SnackbarHostView>,
    );
    const press = (name: string) => user.click(screen.getByRole('button', { name }));
    return { user, onClose, press, advance: time.advance };
  }

  it('reports the Close button with the message id', async () => {
    const { onClose, press } = setupClose();
    await press('Offline');
    expect(onClose).not.toHaveBeenCalled();
    await press('Dismiss');
    expect(onClose.mock.calls).toEqual([['offline', 'close']]);
  });

  it('reports Escape as close', async () => {
    const { user, onClose, press } = setupClose();
    await press('Delete');
    act(() => screen.getByRole('button', { name: 'Undo' }).focus());
    await user.keyboard('{Escape}');
    expect(onClose.mock.calls).toEqual([['deleted', 'close']]);
  });

  it('reports the action, the timeout, a replacement and the app closing it, once each', async () => {
    const { onClose, press, advance: tick } = setupClose();
    await press('Delete');
    await press('Undo');
    await press('Save');
    tick(6100);
    await press('Offline');
    await press('Delete');
    await press('Hide');
    await press('Hide');
    expect(onClose.mock.calls).toEqual([
      ['deleted', 'action'],
      [undefined, 'timeout'],
      ['offline', 'replace'],
      ['deleted', 'app'],
    ]);
  });

  it('keeps a message the action shows on screen until its own time runs out, reporting the old one as action only', async () => {
    const time = fakeTime();
    const onClose = vi.fn();
    const user = userEvent.setup();
    function Undoable() {
      const snackbar = useSnackbar();
      return (
        <button
          type="button"
          onClick={() =>
            snackbar.show({ id: 'deleted', label: 'Deleted', action: { label: 'Undo', onPress: () => snackbar.show({ id: 'restored', label: 'Restored' }) } })
          }
        >
          Delete
        </button>
      );
    }
    render(
      <SnackbarHostView closeLabel="Dismiss" clock={time.clock} scheduler={time.scheduler} focus={browserFocus} onClose={onClose}>
        <Undoable />
      </SnackbarHostView>,
    );
    const remove = screen.getByRole('button', { name: 'Delete' });
    await user.click(remove);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(status()).toHaveTextContent('Restored');
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
    expect(remove).toHaveFocus();
    expect(onClose.mock.calls).toEqual([['deleted', 'action']]);
    time.advance(5900);
    expect(status()).toHaveTextContent('Restored');
    time.advance(200);
    expect(status()).toBeEmptyDOMElement();
    expect(onClose.mock.calls).toEqual([
      ['deleted', 'action'],
      ['restored', 'timeout'],
    ]);
  });
});

describe('Snackbar above a modal', () => {
  it('stays reachable by assistive tech while a modal dialog is open', async () => {
    const time = fakeTime();
    const user = userEvent.setup();
    render(
      <SnackbarHostView closeLabel="Dismiss" clock={time.clock} scheduler={time.scheduler} focus={browserFocus}>
        <Dialog title="Rows" isOpen actions={null}>
          <Trigger message={{ label: 'Removed', action: { label: 'Undo', onPress: () => {} } }} />
        </Dialog>
      </SnackbarHostView>,
    );
    await user.click(screen.getByRole('button', { name: 'Show' }));
    expect(screen.getByRole('status')).toHaveTextContent('Removed');
    expect(screen.getByRole('button', { name: 'Undo' })).toBeVisible();
    expect(document.querySelector('.kit-snackbar')).toHaveAttribute('data-react-aria-top-layer', 'true');
  });
});
