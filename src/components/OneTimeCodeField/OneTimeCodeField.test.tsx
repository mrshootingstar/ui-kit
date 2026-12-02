import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { codeDigits } from './digits';
import { OneTimeCodeField } from './OneTimeCodeField';

describe('codeDigits', () => {
  it.each([
    ['123456', '123456'],
    ['123-456', '123456'],
    [' 12 34 56 ', '123456'],
    ['Code: 987654.', '987654'],
    ['1234567', '123456'],
    ['ab', ''],
  ])('keeps the digits of %j', (text, expected) => {
    expect(codeDigits(text, 6)).toBe(expected);
  });
});

describe('OneTimeCodeField', () => {
  it('asks for a numeric keyboard and one-time-code autofill', () => {
    render(<OneTimeCodeField label="Code" length={6} className="extra" />);
    const input = screen.getByRole('textbox', { name: 'Code' });
    expect(input).toHaveAttribute('inputmode', 'numeric');
    expect(input).toHaveAttribute('autocomplete', 'one-time-code');
    expect(input.closest('.kit-text-field')).toHaveClass('kit-one-time-code-field', 'extra');
  });

  it('keeps only digits from typing and pasting, cut to the length, and completes once', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onComplete = vi.fn();
    render(<OneTimeCodeField label="Code" length={6} onChange={onChange} onComplete={onComplete} />);
    const input = screen.getByRole('textbox', { name: 'Code' });
    await user.click(input);
    await user.keyboard('12a');
    expect(input).toHaveValue('12');
    await user.clear(input);
    await user.paste('123-456-7');
    expect(input).toHaveValue('123456');
    expect(onChange).toHaveBeenLastCalledWith('123456');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('123456');
    await user.keyboard('9');
    expect(onComplete).toHaveBeenCalledTimes(1);
    await user.keyboard('{Backspace}5');
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it('follows a controlled value', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [code, setCode] = useState('');
      return (
        <>
          <OneTimeCodeField label="Code" length={4} value={code} onChange={setCode} />
          <output>{code}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.paste('9 8 7 6 5');
    expect(screen.getByRole('status')).toHaveTextContent('9876');
  });
});
