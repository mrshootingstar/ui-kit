import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from '../IconButton';
import { TextField } from './TextField';

describe('TextField', () => {
  it('labels the input and merges the caller class', () => {
    const { container } = render(<TextField label="Name" className="extra" />);
    expect(screen.getByLabelText('Name')).toBeInstanceOf(HTMLInputElement);
    expect(container.firstElementChild).toHaveClass('kit-text-field', 'extra');
  });

  it('draws a prefix before the input and describes the input with it', () => {
    render(<TextField label="Phone" prefix="+1" description="Mobile only." />);
    const input = screen.getByLabelText('Phone');
    const prefix = screen.getByText('+1');
    expect(prefix).toHaveClass('kit-text-field__prefix');
    expect(prefix.nextElementSibling).toBe(input);
    expect(input).toHaveAccessibleDescription('Mobile only. +1');
  });

  it('focuses the input from a press on its prefix', () => {
    render(<TextField label="Phone" prefix="+1" />);
    fireEvent.mouseDown(screen.getByText('+1'));
    expect(screen.getByLabelText('Phone')).toHaveFocus();
  });

  it('keeps a caller aria-describedby beside the prefix', () => {
    render(
      <>
        <p id="hint">Hint</p>
        <TextField label="Phone" prefix="+1" aria-describedby="hint" />
      </>,
    );
    expect(screen.getByLabelText('Phone')).toHaveAccessibleDescription('+1 Hint');
  });

  it('puts a trailing action inside the fill, after the input in focus order', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const { container } = render(
      <TextField label="Password" trailing={<IconButton icon={<svg />} label="Show password" aria-pressed={false} onPress={onPress} />} />,
    );
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(toggle.parentElement).toHaveClass('kit-text-field__trailing');
    expect(toggle.parentElement!.parentElement).toHaveClass('kit-text-field__frame');
    expect(container.querySelector('.kit-text-field__container')!.contains(toggle)).toBe(false);
    await user.tab();
    expect(screen.getByLabelText('Password')).toHaveFocus();
    await user.tab();
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('keeps focus on the trailing action when it is pressed', async () => {
    const user = userEvent.setup();
    render(<TextField label="Password" trailing={<IconButton icon={<svg />} label="Show password" />} />);
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password')).not.toHaveFocus();
  });

  it('forwards autoCapitalize, autoCorrect and spellCheck to the native input', () => {
    render(<TextField label="Code" autoCapitalize="characters" autoCorrect="off" spellCheck={false} />);
    const input = screen.getByLabelText('Code');
    expect(input).toHaveAttribute('autocapitalize', 'characters');
    expect(input).toHaveAttribute('autocorrect', 'off');
    expect(input).toHaveAttribute('spellcheck', 'false');
  });

  it('describes the input with its description', () => {
    render(<TextField label="Name" description="Shown to others." />);
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Shown to others.');
  });

  it('marks the field invalid and describes the input with the error', () => {
    const { container } = render(<TextField label="Name" description="Shown to others." error="Too short." />);
    const input = screen.getByLabelText('Name');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(expect.stringContaining('Too short.'));
    expect(container.firstElementChild).toHaveAttribute('data-invalid', 'true');
  });

  it('is valid when no error is given', () => {
    render(<TextField label="Name" />);
    expect(screen.getByLabelText('Name')).not.toHaveAttribute('aria-invalid');
  });

  it('reports typed text through onChange', async () => {
    const onChange = vi.fn();
    render(<TextField label="Name" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Name'), 'Sam');
    expect(onChange).toHaveBeenLastCalledWith('Sam');
  });

  it('focuses the input when the label is clicked', async () => {
    render(<TextField label="Name" />);
    await userEvent.click(screen.getByText('Name'));
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('exposes disabled, read-only and required states', () => {
    const { container } = render(
      <>
        <TextField label="A" isDisabled />
        <TextField label="B" isReadOnly />
        <TextField label="C" isRequired />
      </>,
    );
    const [a, b, c] = Array.from(container.children);
    expect(a).toHaveAttribute('data-disabled', 'true');
    expect(screen.getByLabelText('A')).toBeDisabled();
    expect(b).toHaveAttribute('data-readonly', 'true');
    expect(screen.getByLabelText('B')).toHaveAttribute('readonly');
    expect(c).toHaveAttribute('data-required', 'true');
    expect(screen.getByLabelText(/C/)).toBeRequired();
  });

  it('marks a required field with an asterisk whose text alternative is translatable', () => {
    render(
      <>
        <TextField label="Name" isRequired />
        <TextField label="Nombre" isRequired requiredLabel="obligatorio" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Name required' })).toBeRequired();
    expect(screen.getByRole('textbox', { name: 'Nombre obligatorio' })).toBeRequired();
    expect(screen.getAllByText('*')).toHaveLength(2);
  });

  it('shows no asterisk on optional fields', () => {
    render(<TextField label="Name" />);
    expect(screen.queryByText('*')).not.toBeInTheDocument();
  });

  it('focuses the input from a press anywhere on the padded container', () => {
    const { container } = render(<TextField label="Name" />);
    const field = container.querySelector('.kit-text-field__container')!;
    fireEvent.mouseDown(field);
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });

  it('does not focus a disabled input from the container', () => {
    const { container } = render(<TextField label="Name" isDisabled />);
    fireEvent.mouseDown(container.querySelector('.kit-text-field__container')!);
    expect(screen.getByLabelText('Name')).not.toHaveFocus();
  });

  it('sizes the container to at least the target token', () => {
    const css = readFileSync(join(import.meta.dirname, 'TextField.css'), 'utf8');
    const rule = /\.kit-field__container \{[^}]*\}/.exec(css)![0];
    expect(rule).toMatch(/min-block-size: max\([^;]*var\(--kit-sys-target-min\)/);
    expect(rule).toMatch(/cursor: text/);
  });

  it('forwards its ref to the root element', () => {
    const ref = { current: null as HTMLDivElement | null };
    const { container } = render(<TextField label="Name" ref={ref} />);
    expect(ref.current).toBe(container.firstElementChild);
  });

  it('takes its name from an outside label and draws no label inside the container', () => {
    const { container } = render(
      <>
        <h3 id="row-label">Shared row label</h3>
        <TextField aria-labelledby="row-label" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Shared row label' })).toBeInstanceOf(HTMLInputElement);
    expect(container.querySelector('.kit-field__label')).toBeNull();
  });

  it('takes its name from aria-label without a visible label', () => {
    const { container } = render(<TextField aria-label="Search terms" />);
    expect(screen.getByRole('textbox', { name: 'Search terms' })).toBeInstanceOf(HTMLInputElement);
    expect(container.querySelector('label')).toBeNull();
  });

  it('requires a name in its types', () => {
    const unnamed = () => (
      // @ts-expect-error a field needs label, aria-label or aria-labelledby
      <TextField />
    );
    expect(unnamed).toBeTypeOf('function');
  });
});
