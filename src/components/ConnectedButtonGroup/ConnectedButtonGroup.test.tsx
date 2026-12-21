import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConnectedButtonGroup } from './ConnectedButtonGroup';

function Period(props: Partial<Parameters<typeof ConnectedButtonGroup>[0]>) {
  return (
    <ConnectedButtonGroup label="Period" {...props}>
      <ConnectedButtonGroup.Item id="day">Day</ConnectedButtonGroup.Item>
      <ConnectedButtonGroup.Item id="week">Week</ConnectedButtonGroup.Item>
      <ConnectedButtonGroup.Item id="month" isDisabled>
        Month
      </ConnectedButtonGroup.Item>
    </ConnectedButtonGroup>
  );
}

describe('ConnectedButtonGroup', () => {
  it('stacks its segments when vertical, and arrow keys follow the orientation', async () => {
    const user = userEvent.setup();
    render(<Period orientation="vertical" />);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('data-orientation', 'vertical');
    const css = readFileSync(join(import.meta.dirname, 'ConnectedButtonGroup.css'), 'utf8');
    expect(css).toMatch(/\.kit-connected-button-group\[data-orientation="vertical"\] \{\s*flex-flow: column nowrap;/);
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveFocus();
  });

  it('is a named single-choice group by default, with the kit and caller classes', () => {
    render(<Period className="extra" />);
    const group = screen.getByRole('radiogroup', { name: 'Period' });
    expect(group).toHaveClass('kit-connected-button-group', 'extra');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('chooses one with a press and moves with arrow keys', async () => {
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();
    render(<Period onSelectionChange={onSelectionChange} />);
    await user.click(screen.getByRole('radio', { name: 'Day' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(['day']));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: 'Week' })).toHaveFocus();
  });

  it('shows a check mark on the chosen segment only', () => {
    render(<Period defaultSelectedKeys={['week']} />);
    const week = screen.getByRole('radio', { name: 'Week' });
    expect(week).toHaveAttribute('data-selected', 'true');
    expect(week.querySelector('.kit-connected-button__check')).not.toBeNull();
    expect(screen.getByRole('radio', { name: 'Day' }).querySelector('.kit-connected-button__check')).toBeNull();
  });

  it('allows several in multiple mode', async () => {
    const user = userEvent.setup();
    render(<Period selectionMode="multiple" />);
    await user.click(screen.getByRole('button', { name: 'Day' }));
    await user.click(screen.getByRole('button', { name: 'Week' }));
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not choose a disabled segment', async () => {
    const onSelectionChange = vi.fn();
    render(<Period onSelectionChange={onSelectionChange} />);
    await userEvent.click(screen.getByRole('radio', { name: 'Month' }));
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it('names the group by its visible label with showLabel, and points to its description', () => {
    render(<Period showLabel description="Pick one period" isDisabled />);
    const group = screen.getByRole('radiogroup', { name: 'Period' });
    expect(group).not.toHaveAttribute('aria-label');
    const label = screen.getByText('Period');
    expect(label).toHaveClass('kit-connected-button-group-field__label');
    expect(group).toHaveAttribute('aria-labelledby', label.id);
    expect(group).toHaveAccessibleDescription('Pick one period');
    const field = group.parentElement;
    expect(field).toHaveClass('kit-connected-button-group-field');
    expect(field).toHaveAttribute('data-disabled', 'true');
    expect(field?.firstElementChild).toBe(label);
    expect(field?.lastElementChild).toHaveClass('kit-connected-button-group-field__description');
  });

  it('keeps aria-label and draws no label when only a description is given', () => {
    render(<Period description="Pick one period" />);
    const group = screen.getByRole('radiogroup', { name: 'Period' });
    expect(group).toHaveAttribute('aria-label', 'Period');
    expect(group).toHaveAccessibleDescription('Pick one period');
    expect(screen.queryByText('Period')).toBeNull();
  });

  it('renders the group alone without showLabel or description', () => {
    const { container } = render(<Period />);
    expect(container.firstElementChild).toHaveClass('kit-connected-button-group');
  });
});

describe('ConnectedButtonGroup required and error', () => {
  it('marks a required group with an asterisk named by requiredLabel and aria-required', () => {
    render(<Period showLabel isRequired requiredLabel="needed" />);
    const group = screen.getByRole('radiogroup', { name: 'Period needed' });
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(screen.getByRole('img', { name: 'needed' })).toHaveClass('kit-field__required');
  });

  it('draws the error line in place of the description and ties it to the group', () => {
    const { container } = render(<Period showLabel description="Pick one" error="Choose one." />);
    const group = screen.getByRole('radiogroup', { name: 'Period' });
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Choose one.');
    expect(screen.queryByText('Pick one')).toBeNull();
    expect(screen.getByText('Choose one.')).toHaveClass('kit-connected-button-group-field__error');
    expect(container.firstElementChild).toHaveAttribute('data-invalid');
  });

  it('keeps the description when isInvalid has no error text', () => {
    const { container } = render(<Period showLabel description="Pick one" isInvalid />);
    expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription('Pick one');
    expect(container.firstElementChild).toHaveAttribute('data-invalid');
  });

  it('leaves aria-required and aria-invalid off a multiple-choice toolbar', () => {
    render(<Period selectionMode="multiple" isRequired error="Choose some." />);
    const group = screen.getByRole('toolbar');
    expect(group).not.toHaveAttribute('aria-required');
    expect(group).not.toHaveAttribute('aria-invalid');
    expect(group).toHaveAccessibleDescription('Choose some.');
  });

  it('has neither state by default', () => {
    render(<Period showLabel />);
    const group = screen.getByRole('radiogroup');
    expect(group).not.toHaveAttribute('aria-required');
    expect(group).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('img')).toBeNull();
  });

  it('lays short segments out in equal columns, each named in full', async () => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    render(
      <ConnectedButtonGroup label="Days" selectionMode="multiple" segmentWidth="equal">
        {days.map((day) => (
          <ConnectedButtonGroup.Item key={day} id={day} aria-label={day}>
            {day[0]}
          </ConnectedButtonGroup.Item>
        ))}
      </ConnectedButtonGroup>,
    );
    expect(screen.getByRole('toolbar', { name: 'Days' })).toHaveAttribute('data-segment-width', 'equal');
    const monday = screen.getByRole('button', { name: 'Monday' });
    expect(monday).toHaveTextContent('M');
    await userEvent.click(monday);
    expect(monday).toHaveAttribute('aria-pressed', 'true');
  });

  it('hooks segments that hug their labels', () => {
    render(
      <ConnectedButtonGroup label="Sort" segmentWidth="hug">
        <ConnectedButtonGroup.Item id="new">Newest</ConnectedButtonGroup.Item>
      </ConnectedButtonGroup>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Sort' })).toHaveAttribute('data-segment-width', 'hug');
  });

  it('writes no segment-width hook by default', () => {
    render(
      <ConnectedButtonGroup label="Days">
        <ConnectedButtonGroup.Item id="a">A</ConnectedButtonGroup.Item>
      </ConnectedButtonGroup>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Days' })).not.toHaveAttribute('data-segment-width');
  });

  it('asks for its columns as a least inline size, never a flex basis that a column flexbox reads as height (#198)', () => {
    const css = readFileSync(join(import.meta.dirname, 'ConnectedButtonGroup.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const ask = css.slice(css.indexOf(':is(.kit-connected-button-group[data-segment-width="equal"]')).split('}')[0]!;
    expect(ask).toContain('flex: 1 0 auto;');
    expect(ask).toMatch(/min-inline-size: min\(100%, calc\(var\(--_kit-connected-button-group-columns/);
    expect(ask).not.toMatch(/flex(-basis)?:[^;]*calc/);
    expect(ask).toContain('max-block-size: max-content;');
    // The group inside its own field leaves the ask to the field.
    expect(ask).toContain(':not([data-orientation="vertical"], .kit-connected-button-group-field > *)');
  });
});

