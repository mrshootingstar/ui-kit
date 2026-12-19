import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { TextArea, type TextAreaSelection } from './TextArea';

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

  it('selects a controlled selection in the text area, on mount and on each change (#193)', () => {
    const { rerender } = render(<TextArea label="Note" value="Hello world" onChange={() => {}} selection={{ start: 6, end: 11 }} />);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect([area.selectionStart, area.selectionEnd]).toEqual([6, 11]);
    expect(area).not.toHaveFocus();
    rerender(<TextArea label="Note" value="Hello world" onChange={() => {}} selection={{ start: 0, end: 5 }} />);
    expect([area.selectionStart, area.selectionEnd]).toEqual([0, 5]);
    expect(area).not.toHaveFocus();
  });

  it('reports the reader selecting, moving the caret and typing through onSelectionChange (#193)', async () => {
    const onSelectionChange = vi.fn();
    render(<TextArea label="Note" defaultValue="Hello" onSelectionChange={onSelectionChange} />);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox');
    await userEvent.click(area);
    await userEvent.type(area, '!', { initialSelectionStart: 5, initialSelectionEnd: 5 });
    expect(onSelectionChange).toHaveBeenLastCalledWith({ start: 6, end: 6 });
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(onSelectionChange).toHaveBeenLastCalledWith({ start: 4, end: 4 });
    await userEvent.pointer([{ target: area, offset: 0, keys: '[MouseLeft>]' }, { offset: 3 }, { keys: '[/MouseLeft]' }]);
    expect(onSelectionChange).toHaveBeenLastCalledWith({ start: 0, end: 3 });
  });

  it('keeps the caret where the reader types when value and selection are controlled (#193)', async () => {
    function Controlled() {
      const [value, setValue] = useState('ab');
      const [selection, setSelection] = useState<TextAreaSelection>({ start: 1, end: 1 });
      return <TextArea label="Note" value={value} onChange={setValue} selection={selection} onSelectionChange={setSelection} />;
    }
    render(<Controlled />);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox');
    await userEvent.type(area, 'xy', { initialSelectionStart: 1, initialSelectionEnd: 1 });
    expect(area.value).toBe('axyb');
    expect([area.selectionStart, area.selectionEnd]).toEqual([3, 3]);
  });

  it('with focusOnSelect, returns focus to the field with the new selection after a toolbar press (#193)', async () => {
    function Bold() {
      const [value, setValue] = useState('Hello world');
      const [selection, setSelection] = useState<TextAreaSelection>({ start: 6, end: 11 });
      const wrap = () => {
        setValue(`${value.slice(0, selection.start)}**${value.slice(selection.start, selection.end)}**${value.slice(selection.end)}`);
        setSelection({ start: selection.start + 2, end: selection.end + 2 });
      };
      return (
        <>
          <TextArea label="Note" value={value} onChange={setValue} selection={selection} onSelectionChange={setSelection} focusOnSelect />
          <button onClick={wrap}>Bold</button>
        </>
      );
    }
    render(<Bold />);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect(area).not.toHaveFocus();
    await userEvent.click(screen.getByRole('button', { name: 'Bold' }));
    expect(area.value).toBe('Hello **world**');
    expect(area).toHaveFocus();
    expect([area.selectionStart, area.selectionEnd]).toEqual([8, 13]);
  });

  it('without focusOnSelect, a changed selection leaves focus where it is (#193)', async () => {
    function Move() {
      const [selection, setSelection] = useState<TextAreaSelection>({ start: 0, end: 0 });
      return (
        <>
          <TextArea label="Note" defaultValue="Hello" selection={selection} />
          <button onClick={() => setSelection({ start: 1, end: 4 })}>Select</button>
        </>
      );
    }
    render(<Move />);
    const button = screen.getByRole('button', { name: 'Select' });
    await userEvent.click(button);
    const area = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect([area.selectionStart, area.selectionEnd]).toEqual([1, 4]);
    expect(button).toHaveFocus();
  });

  it('requires a name in its types', () => {
    const unnamed = () => (
      // @ts-expect-error a field needs label, aria-label or aria-labelledby
      <TextArea />
    );
    expect(unnamed).toBeTypeOf('function');
  });
});
