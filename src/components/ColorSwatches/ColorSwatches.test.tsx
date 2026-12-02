import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ColorSwatches, type Swatch } from './ColorSwatches';

const swatches: Swatch[] = [
  { id: 'tone-1', label: 'Blue', color: 'var(--tone-1)', onColor: 'var(--on-tone-1)' },
  { id: 'tone-2', label: 'Green', color: '#2e7d32' },
  { id: 'tone-3', label: 'Orange', color: 'rgb(230 120 0)' },
];

function Controlled({ onChange }: { onChange?: (id: string) => void }) {
  const [value, setValue] = useState('tone-1');
  return (
    <ColorSwatches
      label="Colour"
      swatches={swatches}
      value={value}
      onChange={(id) => {
        setValue(id);
        onChange?.(id);
      }}
    />
  );
}

describe('ColorSwatches', () => {
  it('is a listbox named by its label with one named option per swatch', () => {
    render(<ColorSwatches label="Colour" swatches={swatches} className="extra" />);
    const listbox = screen.getByRole('listbox', { name: 'Colour' });
    expect(listbox.closest('.kit-color-swatches')).toHaveClass('extra');
    expect(screen.getAllByRole('option').map((option) => option.getAttribute('aria-label'))).toEqual(['Blue', 'Green', 'Orange']);
  });

  it('paints each swatch from its caller colour, custom properties included', () => {
    render(<ColorSwatches label="Colour" swatches={swatches} />);
    const blue = screen.getByRole('option', { name: 'Blue' });
    expect(blue.style.getPropertyValue('--_kit-color-swatches-fill')).toBe('var(--tone-1)');
    expect(blue.style.getPropertyValue('--_kit-color-swatches-on-fill')).toBe('var(--on-tone-1)');
  });

  it('marks the chosen swatch with a check mark, not colour alone', () => {
    render(<Controlled />);
    const blue = screen.getByRole('option', { name: 'Blue' });
    expect(blue).toHaveAttribute('aria-selected', 'true');
    expect(blue).toHaveAttribute('data-selected', 'true');
    expect(blue.querySelector('.kit-color-swatches__check')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Green' }).querySelector('.kit-color-swatches__check')).toBeNull();
  });

  it('moves with the arrow keys and picks with Space, reporting the id', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Controlled onChange={onChange} />);
    await user.tab();
    expect(screen.getByRole('option', { name: 'Blue' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('option', { name: 'Green' })).toHaveFocus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith('tone-2');
    expect(screen.getByRole('option', { name: 'Green' })).toHaveAttribute('aria-selected', 'true');
  });

  it('keeps a choice: pressing the chosen swatch again does not clear it', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await userEvent.click(screen.getByRole('option', { name: 'Blue' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: 'Blue' })).toHaveAttribute('aria-selected', 'true');
  });

  it('carries a hidden name tooltip that keyboard focus reveals', async () => {
    const user = userEvent.setup();
    render(<ColorSwatches label="Colour" swatches={swatches} defaultValue="tone-3" />);
    await user.tab();
    const orange = screen.getByRole('option', { name: 'Orange' });
    expect(orange).toHaveAttribute('data-focus-visible', 'true');
    const tooltip = orange.querySelector('.kit-color-swatches__tooltip');
    expect(tooltip).toHaveTextContent('Orange');
    expect(tooltip).toHaveAttribute('aria-hidden', 'true');
  });

  it('cannot change while disabled', async () => {
    const onChange = vi.fn();
    const { container } = render(<ColorSwatches label="Colour" swatches={swatches} defaultValue="tone-1" isDisabled onChange={onChange} />);
    expect(container.querySelector('.kit-color-swatches')).toHaveAttribute('data-disabled', 'true');
    await userEvent.click(screen.getByRole('option', { name: 'Green' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('option', { name: 'Green' })).toHaveAttribute('aria-disabled', 'true');
  });

  it('takes an outside label through aria-label', () => {
    render(<ColorSwatches aria-label="Item colour" swatches={swatches} />);
    expect(screen.getByRole('listbox', { name: 'Item colour' })).toBeInTheDocument();
  });
});
