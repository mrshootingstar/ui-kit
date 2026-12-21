import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileButton } from './FileButton';
import { FileDrop, type FileDropProps } from './FileDrop';

const file = (name: string, type: string, size = 10) => new File(['x'.repeat(size)], name, { type });
const photo = file('photo.png', 'image/png');
const scan = file('scan.pdf', 'application/pdf');
const notes = file('notes.txt', 'text/plain');
const large = file('large.png', 'image/png', 2000);

/** jsdom has no DataTransfer; React Aria reads only these fields of a native file drag. */
const transfer = (files: File[]) => ({
  types: ['Files'],
  items: files.map((item) => ({ kind: 'file', type: item.type, getAsFile: () => item })),
  files,
  getData: () => '',
  dropEffect: 'none',
  effectAllowed: 'all',
});

function setup(props: Partial<FileDropProps> = {}) {
  const onFiles = vi.fn();
  const onReject = vi.fn();
  const view = render(
    <FileDrop label="Upload files" buttonLabel="Choose files" dropLabel="Drop to upload" accept={['image/*', '.pdf']} maxSize={1000} multiple onFiles={onFiles} onReject={onReject} className="extra" {...props}>
      <p>Page content</p>
    </FileDrop>,
  );
  const zone = view.container.querySelector('.kit-file-drop') as HTMLElement;
  return { onFiles, onReject, zone, view };
}

describe('FileDrop', () => {
  it('wraps the content with a named drop target and a picker button, and merges the caller class', () => {
    const { zone } = setup();
    expect(zone).toHaveClass('extra');
    expect(zone).toHaveTextContent('Page content');
    expect(screen.getByRole('button', { name: 'Choose files' })).toHaveClass('kit-button');
    expect(screen.getByRole('button', { name: 'Upload files' })).toBeInTheDocument();
  });

  it('marks the region as a drop target while files are over it and clears it when they leave', () => {
    const { zone } = setup();
    const dataTransfer = transfer([photo]);
    fireEvent.dragEnter(zone, { dataTransfer });
    fireEvent.dragOver(zone, { dataTransfer });
    expect(zone).toHaveAttribute('data-drop-target', 'true');
    expect(zone.querySelector('.kit-file-drop__overlay')).toHaveTextContent('Drop to upload');
    fireEvent.dragLeave(zone, { dataTransfer });
    expect(zone).not.toHaveAttribute('data-drop-target');
  });

  it('labels the overlay with the drop target name when no drop label is given', () => {
    const { zone } = setup({ dropLabel: undefined });
    expect(zone.querySelector('.kit-file-drop__label')).toHaveTextContent('Upload files');
  });

  it('passes dropped files through the rules and reports the rejected ones with a reason', async () => {
    const { zone, onFiles, onReject } = setup();
    const dataTransfer = transfer([photo, notes, scan, large]);
    fireEvent.dragEnter(zone, { dataTransfer });
    await act(async () => {
      fireEvent.drop(zone, { dataTransfer });
    });
    await waitFor(() => expect(onFiles).toHaveBeenCalledWith([photo, scan]));
    expect(onReject).toHaveBeenCalledWith([
      { file: notes, reason: 'type' },
      { file: large, reason: 'size' },
    ]);
    expect(zone).not.toHaveAttribute('data-drop-target');
  });

  it('takes only the first file when it does not allow several', async () => {
    const { zone, onFiles, onReject } = setup({ multiple: false });
    const dataTransfer = transfer([photo, scan]);
    fireEvent.dragEnter(zone, { dataTransfer });
    await act(async () => {
      fireEvent.drop(zone, { dataTransfer });
    });
    await waitFor(() => expect(onFiles).toHaveBeenCalledWith([photo]));
    expect(onReject).not.toHaveBeenCalled();
  });

  it('opens the picker from the button, with the accepted types, and applies the same rules', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { zone, onFiles, onReject } = setup();
    const input = zone.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input).toHaveAttribute('accept', 'image/*,.pdf');
    expect(input).toHaveAttribute('multiple');
    const click = vi.spyOn(input, 'click');
    await user.click(screen.getByRole('button', { name: 'Choose files' }));
    expect(click).toHaveBeenCalled();
    await user.upload(input, [photo, notes]);
    expect(onFiles).toHaveBeenCalledWith([photo]);
    expect(onReject).toHaveBeenCalledWith([{ file: notes, reason: 'type' }]);
  });

  it('opens the picker from the keyboard', async () => {
    const user = userEvent.setup();
    const { zone } = setup();
    const click = vi.spyOn(zone.querySelector('input[type="file"]') as HTMLInputElement, 'click');
    screen.getByRole('button', { name: 'Choose files' }).focus();
    await user.keyboard('{Enter}');
    expect(click).toHaveBeenCalled();
  });
});

describe('FileDrop actionPlacement', () => {
  const order = (zone: HTMLElement) => [...zone.children].map((child) => (child.classList.contains('kit-file-drop__action') ? 'action' : child.tagName === 'P' ? 'content' : null)).filter(Boolean);

  it('puts the button before the content by default', () => {
    const { zone } = setup();
    expect(order(zone)).toEqual(['action', 'content']);
  });

  it('puts the button after the content with end, in reading and focus order', () => {
    const { zone } = setup({ actionPlacement: 'end' });
    expect(order(zone)).toEqual(['content', 'action']);
    expect(zone.lastElementChild).toHaveClass('kit-file-drop__overlay');
  });

  it('renders no button of its own with none; the region still takes drops anywhere on it (#213)', async () => {
    const { zone, onFiles } = setup({ actionPlacement: 'none' });
    expect(order(zone)).toEqual(['content']);
    expect(zone.querySelector('.kit-file-drop__action, input[type="file"]')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Choose files' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Upload files' })).toBeInTheDocument();
    const dataTransfer = transfer([photo]);
    const content = zone.querySelector('p')!;
    fireEvent.dragEnter(content, { dataTransfer });
    expect(zone).toHaveAttribute('data-drop-target', 'true');
    await act(async () => {
      fireEvent.drop(content, { dataTransfer });
    });
    await waitFor(() => expect(onFiles).toHaveBeenCalledWith([photo]));
  });

  it('takes a FileButton the page places inside it, with the same rules for picked and dropped files (#213)', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onFiles = vi.fn();
    const onReject = vi.fn();
    const rules = { accept: ['image/*', '.pdf'], maxSize: 1000, multiple: true, onFiles, onReject };
    const { container } = render(
      <FileDrop label="Upload files" buttonLabel="Add photo" actionPlacement="none" {...rules}>
        <p>Text first</p>
        <div className="actions">
          <FileButton {...rules}>Add photo</FileButton>
          <button type="button">From your library</button>
        </div>
      </FileDrop>,
    );
    const zone = container.querySelector('.kit-file-drop') as HTMLElement;
    expect(zone.querySelector('.kit-file-drop__action')).toBeNull();
    const buttons = [...zone.querySelectorAll('.actions button')].map((button) => button.textContent);
    expect(buttons).toEqual(['Add photo', 'From your library']);
    await user.upload(zone.querySelector('input[type="file"]') as HTMLInputElement, [photo, notes]);
    expect(onFiles).toHaveBeenLastCalledWith([photo]);
    expect(onReject).toHaveBeenLastCalledWith([{ file: notes, reason: 'type' }]);
    const dataTransfer = transfer([scan, large]);
    const gap = zone.querySelector('.actions')!;
    fireEvent.dragEnter(gap, { dataTransfer });
    await act(async () => {
      fireEvent.drop(gap, { dataTransfer });
    });
    await waitFor(() => expect(onFiles).toHaveBeenLastCalledWith([scan]));
    expect(onReject).toHaveBeenLastCalledWith([{ file: large, reason: 'size' }]);
  });

  it('marks the inline layout and draws a filled button when asked', () => {
    const { container } = render(
      <FileDrop label="Upload media" buttonLabel="Upload" onFiles={() => {}} layout="inline" buttonVariant="filled">
        <p>PDF or image, up to 10 MB</p>
      </FileDrop>,
    );
    expect(container.querySelector('.kit-file-drop')).toHaveAttribute('data-layout', 'inline');
    expect(screen.getByRole('button', { name: 'Upload' })).toHaveAttribute('data-variant', 'filled');
  });

  it('stacks with a tonal button by default', () => {
    const { container } = render(<FileDrop label="Upload media" buttonLabel="Upload" onFiles={() => {}} />);
    expect(container.querySelector('.kit-file-drop')).toHaveAttribute('data-layout', 'stack');
    expect(screen.getByRole('button', { name: 'Upload' })).toHaveAttribute('data-variant', 'tonal');
  });
});
