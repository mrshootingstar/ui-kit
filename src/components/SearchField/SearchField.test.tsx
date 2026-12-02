import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchField } from './SearchField';

describe('SearchField', () => {
  it('is a named search box that reports what is typed', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SearchField label="Search items" placeholder="Search" onChange={onChange} className="extra" />);
    const box = screen.getByRole('searchbox', { name: 'Search items' });
    expect(box.closest('.kit-search-field')).toHaveClass('extra');
    await user.type(box, 'cat');
    expect(onChange).toHaveBeenLastCalledWith('cat');
  });

  it('shows a visible clear button only while there is text, and it clears', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<SearchField label="Search" clearIcon={<svg />} clearLabel="Clear" onClear={onClear} />);
    const field = screen.getByRole('searchbox').closest('.kit-search-field')!;
    expect(field).toHaveAttribute('data-empty', 'true');
    await user.type(screen.getByRole('searchbox'), 'dog');
    expect(field).not.toHaveAttribute('data-empty');
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(onClear).toHaveBeenCalledOnce();
  });

  it('clears with Escape and has no clear button without a glyph', async () => {
    const user = userEvent.setup();
    render(<SearchField label="Search" defaultValue="bird" />);
    expect(screen.queryByRole('button')).toBeNull();
    await user.click(screen.getByRole('searchbox'));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
});
