import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextArea } from './TextArea';

describe('TextArea', () => {
  it('labels a multi-line text area and merges the caller class', () => {
    const { container } = render(<TextArea label="Note" className="extra" />);
    const area = screen.getByRole('textbox', { name: 'Note' });
    expect(area).toBeInstanceOf(HTMLTextAreaElement);
    expect(area).toHaveAttribute('rows', '3');
    expect(container.firstElementChild).toHaveClass('kit-text-area', 'kit-field', 'extra');
  });

  it('forwards autoCapitalize, autoCorrect and spellCheck to the native text area', () => {
    render(<TextArea label="Note" autoCapitalize="sentences" autoCorrect="on" spellCheck />);
    const area = screen.getByLabelText('Note');
    expect(area).toHaveAttribute('autocapitalize', 'sentences');
    expect(area).toHaveAttribute('autocorrect', 'on');
    expect(area).toHaveAttribute('spellcheck', 'true');
  });

  it('keeps the plain text area, resizable, unless autoGrow is set', () => {
    const { container } = render(<TextArea label="Note" />);
    expect(container.querySelector('.kit-text-area__grow')).toBeNull();
  });

  it('with autoGrow, mirrors the placeholder while empty and the text once typed, hidden from assistive technology', async () => {
    const onChange = vi.fn();
    const { container } = render(<TextArea label="Note" autoGrow rows={2} maxRows={5} placeholder="Where the key is" onChange={onChange} />);
    const mirror = container.querySelector('.kit-text-area__mirror')!;
    expect(mirror).toHaveAttribute('aria-hidden', 'true');
    expect(mirror.textContent).toBe('Where the key is ');
    expect(container.querySelector<HTMLElement>('.kit-text-area__grow')!.style.getPropertyValue('--_kit-text-area-max-rows')).toBe('5');
    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '2');
    await userEvent.type(screen.getByRole('textbox'), 'Under the mat{Enter}');
    expect(mirror.textContent).toBe('Under the mat\n ');
    expect(onChange).toHaveBeenLastCalledWith('Under the mat\n');
  });

  it('with autoGrow, mirrors a controlled value', () => {
    const { container } = render(<TextArea label="Note" autoGrow value="Set by the page" onChange={() => {}} />);
    expect(container.querySelector('.kit-text-area__mirror')!.textContent).toBe('Set by the page ');
  });

  it('takes a row count', () => {
    render(<TextArea label="Note" rows={6} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('rows', '6');
  });

  it('reports typed lines through onChange', async () => {
    const onChange = vi.fn();
    render(<TextArea label="Note" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), 'a{Enter}b');
    expect(onChange).toHaveBeenLastCalledWith('a\nb');
  });

  it('describes the field with its description and error', () => {
    render(<TextArea label="Note" description="Private." error="Too short." />);
    const area = screen.getByRole('textbox');
    expect(area).toHaveAttribute('aria-invalid', 'true');
    expect(area).toHaveAccessibleDescription(expect.stringContaining('Private.'));
    expect(area).toHaveAccessibleDescription(expect.stringContaining('Too short.'));
  });

  it('marks a required field with a translatable asterisk', () => {
    render(<TextArea label="Nota" isRequired requiredLabel="obligatorio" />);
    expect(screen.getByRole('textbox', { name: 'Nota obligatorio' })).toBeRequired();
  });

  it('focuses the text area from a press on the padded container', () => {
    const { container } = render(<TextArea label="Note" />);
    fireEvent.mouseDown(container.querySelector('.kit-text-area__container')!);
    expect(screen.getByRole('textbox')).toHaveFocus();
  });

  it('exposes disabled and read-only states', () => {
    const { container } = render(
      <>
        <TextArea label="A" isDisabled />
        <TextArea label="B" isReadOnly />
      </>,
    );
    const [a, b] = Array.from(container.children);
    expect(a).toHaveAttribute('data-disabled', 'true');
    expect(b).toHaveAttribute('data-readonly', 'true');
  });

  it('takes its name from an outside label and draws no label inside the container', () => {
    const { container } = render(
      <>
        <h3 id="row-label">Shared row label</h3>
        <TextArea aria-labelledby="row-label" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Shared row label' })).toBeInstanceOf(HTMLTextAreaElement);
    expect(container.querySelector('.kit-field__label')).toBeNull();
  });

  it('takes its name from aria-label without a visible label', () => {
    const { container } = render(<TextArea aria-label="Search terms" />);
    expect(screen.getByRole('textbox', { name: 'Search terms' })).toBeInstanceOf(HTMLTextAreaElement);
    expect(container.querySelector('label')).toBeNull();
  });

  it('requires a name in its types', () => {
    const unnamed = () => (
      // @ts-expect-error a field needs label, aria-label or aria-labelledby
      <TextArea />
    );
    expect(unnamed).toBeTypeOf('function');
  });
});
