import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { useState } from 'react';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ChoiceTileGroup, type ChoiceTileGroupProps } from './ChoiceTileGroup';

function Travel(props: Partial<ChoiceTileGroupProps> & { busy?: string; locked?: string }) {
  const { busy, locked, ...rest } = props;
  return (
    <ChoiceTileGroup label="How do you travel?" {...rest}>
      <ChoiceTileGroup.Tile id="walk" icon={<svg data-testid="walk-icon" />} isBusy={busy === 'walk'}>
        On foot
      </ChoiceTileGroup.Tile>
      <ChoiceTileGroup.Tile id="bike" isBusy={busy === 'bike'}>
        By bike
      </ChoiceTileGroup.Tile>
      <ChoiceTileGroup.Tile id="train" isDisabled={locked === 'train'}>
        By train
      </ChoiceTileGroup.Tile>
    </ChoiceTileGroup>
  );
}

const tile = (name: string) => screen.getByRole('button', { name });

describe('ChoiceTileGroup', () => {
  it('is a named list of unpressed tile buttons and merges the caller classes', () => {
    const { container } = render(<Travel className="extra" />);
    expect(container.firstElementChild).toHaveClass('kit-choice-tile-group', 'extra');
    expect(screen.getByRole('list', { name: 'How do you travel?' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    for (const button of screen.getAllByRole('button')) expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('puts the icon above the label and keeps it out of the name', () => {
    render(<Travel />);
    const button = tile('On foot');
    const [icon, label] = Array.from(button.children);
    expect(icon).toHaveClass('kit-choice-tile__icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(label).toHaveClass('kit-choice-tile__label');
    expect(button.querySelector('.kit-choice-tile__icon')).toContainElement(screen.getByTestId('walk-icon'));
    expect(tile('By bike').querySelector('.kit-choice-tile__icon')).toBeNull();
  });

  it('answers on one press and marks the chosen tile with a check as well as colour', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Travel onChange={onChange} />);
    await user.click(tile('By bike'));
    expect(onChange).toHaveBeenCalledWith('bike');
    expect(tile('By bike')).toHaveAttribute('aria-pressed', 'true');
    const item = tile('By bike').closest('.kit-choice-tile');
    expect(item).toHaveAttribute('data-selected', 'true');
    expect(item?.querySelector('.kit-choice-tile__check[data-mark="check"]')).not.toBeNull();
    await user.click(tile('By bike'));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('follows a controlled value', () => {
    render(<Travel value="walk" />);
    expect(tile('On foot')).toHaveAttribute('aria-pressed', 'true');
    expect(tile('By bike')).toHaveAttribute('aria-pressed', 'false');
  });

  it('answers from the keyboard, one tab stop per tile', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Travel onChange={onChange} />);
    await user.tab();
    expect(tile('On foot')).toHaveFocus();
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledWith('bike');
  });

  it('keeps a locked tile focusable and readable but ignores presses', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Travel onChange={onChange} locked="train" />);
    const train = tile('By train');
    expect(train).toHaveAttribute('aria-disabled', 'true');
    expect(train).not.toBeDisabled();
    expect(train.closest('.kit-choice-tile')).toHaveAttribute('data-disabled', 'true');
    await user.click(train);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('locks every tile with isDisabled', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    const { container } = render(<Travel onChange={onChange} isDisabled />);
    expect(container.firstElementChild).toHaveAttribute('data-disabled', 'true');
    for (const button of screen.getAllByRole('button')) expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.click(tile('On foot'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows a spinner in the icon slot of a busy tile, marks it aria-busy and ignores presses', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Travel onChange={onChange} busy="walk" />);
    const walk = tile('On foot');
    expect(walk.closest('.kit-choice-tile')).toHaveAttribute('aria-busy', 'true');
    expect(walk.closest('.kit-choice-tile')).toHaveAttribute('data-busy', 'true');
    expect(walk).toHaveAttribute('aria-disabled', 'true');
    expect(walk.querySelector('.kit-choice-tile__icon .kit-spinner')).not.toBeNull();
    expect(screen.queryByTestId('walk-icon')).toBeNull();
    await user.click(walk);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('gives a busy tile without an icon the icon slot for its spinner', () => {
    render(<Travel busy="bike" />);
    expect(tile('By bike').querySelector('.kit-choice-tile__icon .kit-spinner')).not.toBeNull();
  });

  it('lays tiles out in two columns, three from 30rem of container width, and never shrinks text', () => {
    const css = readFileSync(join(import.meta.dirname, 'ChoiceTileGroup.css'), 'utf8');
    expect(css).toMatch(/container: kit-choice-tile-group \/ inline-size/);
    expect(css).toMatch(/\.kit-choice-tile-group__tiles \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);[^}]*grid-auto-rows: 1fr/);
    expect(css).toMatch(/@container kit-choice-tile-group \(width >= 30rem\) \{\s*\.kit-choice-tile-group__tiles \{\s*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\)/);
    expect(css).not.toMatch(/clamp\(|cqi|vw/);
  });

  it('tells assistive tech that a tile shows or hides more content, and only that tile', async () => {
    const user = userEvent.setup();
    function Other() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <>
          <ChoiceTileGroup label="Who can see this?" value={value} onChange={setValue}>
            <ChoiceTileGroup.Tile id="everyone">Everyone</ChoiceTileGroup.Tile>
            <ChoiceTileGroup.Tile id="other" isExpanded={value === 'other'} controls="other-answer">
              Other
            </ChoiceTileGroup.Tile>
          </ChoiceTileGroup>
          <div id="other-answer" hidden={value !== 'other'} />
        </>
      );
    }
    render(<Other />);
    expect(tile('Other')).toHaveAttribute('aria-expanded', 'false');
    expect(tile('Other')).toHaveAttribute('aria-controls', 'other-answer');
    expect(tile('Everyone')).not.toHaveAttribute('aria-expanded');
    expect(tile('Everyone')).not.toHaveAttribute('aria-controls');
    await user.click(tile('Other'));
    expect(tile('Other')).toHaveAttribute('aria-expanded', 'true');
    expect(tile('Other')).toHaveAttribute('aria-pressed', 'true');
  });

  it('throws outside a group', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ChoiceTileGroup.Tile id="x">X</ChoiceTileGroup.Tile>)).toThrow(/inside a ChoiceTileGroup/);
    vi.restoreAllMocks();
  });
});
