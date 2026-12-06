import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileButton } from './FileButton';

const file = (name: string, type: string, size = 10) => new File(['x'.repeat(size)], name, { type });

describe('FileButton', () => {
  it('opens a picker with the accepted types and sorts picks by type and size, like FileDrop', async () => {
    const onFiles = vi.fn();
    const onReject = vi.fn();
    const { container } = render(
      <FileButton accept={['image/*', '.pdf']} maxSize={1000} multiple onFiles={onFiles} onReject={onReject} variant="filled">
        Upload
      </FileButton>,
    );
    expect(screen.getByRole('button', { name: 'Upload' })).toHaveAttribute('data-variant', 'filled');
    expect(container.querySelector('.kit-file-drop')).toBeNull();
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    expect(input.accept).toBe('image/*,.pdf');
    expect(input.multiple).toBe(true);
    const photo = file('photo.png', 'image/png');
    const notes = file('notes.txt', 'text/plain');
    const large = file('large.png', 'image/png', 2000);
    await userEvent.setup({ applyAccept: false }).upload(input, [photo, notes, large]);
    expect(onFiles).toHaveBeenCalledWith([photo]);
    expect(onReject).toHaveBeenCalledWith([
      { file: notes, reason: 'type' },
      { file: large, reason: 'size' },
    ]);
  });

  it('takes only the first pick unless multiple', async () => {
    const onFiles = vi.fn();
    const { container } = render(<FileButton onFiles={onFiles}>Upload</FileButton>);
    const a = file('a.png', 'image/png');
    await userEvent.setup().upload(container.querySelector('input[type="file"]') as HTMLInputElement, [a, file('b.png', 'image/png')]);
    expect(onFiles).toHaveBeenCalledWith([a]);
  });
});
