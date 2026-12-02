import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { nativeSelectSnippet } from '../../stories/nativeSelectSnippet';
import { NativeSelect } from './NativeSelect';
import { Select } from './Select';

function Sizes(props: Partial<Parameters<typeof Select>[0]>) {
  return (
    <Select label="Size" {...props}>
      <Select.Item id="s">Small</Select.Item>
      <Select.Item id="m">Medium</Select.Item>
      <Select.Item id="l" isDisabled>
        Large
      </Select.Item>
    </Select>
  );
}

describe('Select', () => {
  it('names its trigger by the label and merges the caller class', () => {
    render(<Sizes className="extra" placeholder="Choose" />);
    const trigger = screen.getByRole('button', { name: /Size/ });
    expect(trigger).toHaveTextContent('Choose');
    expect(trigger.closest('.kit-field')).toHaveClass('kit-select', 'extra');
  });

  it('opens with the keyboard, picks an option and reports it', async () => {
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();
    render(<Sizes onSelectionChange={onSelectionChange} />);
    await user.tab();
    await user.keyboard('{ArrowDown}');
    const listbox = await screen.findByRole('listbox');
    await user.click(within(listbox).getByRole('option', { name: 'Medium' }));
    expect(onSelectionChange).toHaveBeenCalledWith('m');
    expect(screen.getByRole('button', { name: /Size/ })).toHaveTextContent('Medium');
  });

  it('marks the chosen option with a check mark, not colour alone', async () => {
    render(<Sizes defaultSelectedKey="m" defaultOpen />);
    const option = await screen.findByRole('option', { name: 'Medium' });
    expect(option).toHaveAttribute('aria-selected', 'true');
    expect(option.querySelector('.kit-select__check')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Small' }).querySelector('.kit-select__check')).toBeNull();
  });

  it('does not pick a disabled option', async () => {
    const onSelectionChange = vi.fn();
    render(<Sizes defaultOpen onSelectionChange={onSelectionChange} />);
    await userEvent.click(await screen.findByRole('option', { name: 'Large' }));
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it('shows an error and marks the field invalid', () => {
    render(<Sizes error="Choose a size." />);
    expect(screen.getByRole('button', { name: /Size/ }).closest('.kit-field')).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByText('Choose a size.')).toBeInTheDocument();
  });

  it('cannot open while disabled', async () => {
    render(<Sizes isDisabled />);
    await userEvent.click(screen.getByRole('button', { name: /Size/ }));
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});

/** An element tree as tag, sorted attributes and text, so markup from React and from plain HTML compare equal. */
function shape(node: Element): unknown {
  const attributes = [...node.attributes].map((attribute) => `${attribute.name}=${attribute.value}`).sort();
  const children = [...node.childNodes].flatMap((child) =>
    child instanceof Element ? [shape(child)] : child.textContent?.trim() ? [child.textContent.trim()] : [],
  );
  return { tag: node.tagName.toLowerCase(), attributes, children };
}

function Languages(props: { onChange?: (value: string) => void; isDisabled?: boolean; error?: string; description?: string }) {
  return (
    <Select native label="Language" defaultValue="ts" {...props}>
      <Select.Option value="ts">TypeScript</Select.Option>
      <Select.Option value="py">Python</Select.Option>
      <Select.Option value="rs" isDisabled>
        Rust
      </Select.Option>
    </Select>
  );
}

describe('Select native', () => {
  it('renders a real select named by its label, in the filled field with the chevron', () => {
    const { container } = render(<Languages />);
    const select = screen.getByRole('combobox', { name: 'Language' });
    expect(select).toBeInstanceOf(HTMLSelectElement);
    expect(select).toHaveValue('ts');
    expect(container.firstElementChild).toHaveClass('kit-select', 'kit-field');
    expect(container.firstElementChild).toHaveAttribute('data-native', 'true');
    expect(select.closest('.kit-field__container')!.querySelector('[data-mark="chevron"]')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Rust' })).toBeDisabled();
  });

  it('reports the chosen value through onChange', async () => {
    const onChange = vi.fn();
    render(<Languages onChange={onChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox'), 'py');
    expect(onChange).toHaveBeenCalledWith('py');
  });

  it('focuses the select and opens its picker from a press anywhere on the container', () => {
    const showPicker = vi.fn();
    Object.defineProperty(HTMLSelectElement.prototype, 'showPicker', { value: showPicker, configurable: true });
    try {
      render(<Languages />);
      fireEvent.mouseDown(screen.getByText('Language'));
      expect(screen.getByRole('combobox')).toHaveFocus();
      expect(showPicker).toHaveBeenCalledTimes(1);
    } finally {
      delete (HTMLSelectElement.prototype as { showPicker?: unknown }).showPicker;
    }
  });

  it('describes the select with its description and error, and marks it invalid', () => {
    const { container } = render(<Languages description="Used for highlighting." error="Choose one." />);
    const select = screen.getByRole('combobox');
    expect(select).toHaveAccessibleDescription('Used for highlighting. Choose one.');
    expect(select).toHaveAttribute('aria-invalid', 'true');
    expect(container.firstElementChild).toHaveAttribute('data-invalid', 'true');
  });

  it('exposes the disabled state on the root and the select, and opens no picker', () => {
    const showPicker = vi.fn();
    Object.defineProperty(HTMLSelectElement.prototype, 'showPicker', { value: showPicker, configurable: true });
    try {
      const { container } = render(<Languages isDisabled />);
      expect(screen.getByRole('combobox')).toBeDisabled();
      expect(container.firstElementChild).toHaveAttribute('data-disabled', 'true');
      fireEvent.mouseDown(screen.getByText('Language'));
      expect(showPicker).not.toHaveBeenCalled();
    } finally {
      delete (HTMLSelectElement.prototype as { showPicker?: unknown }).showPicker;
    }
  });

  it('takes its name from aria-label without a visible label', () => {
    const { container } = render(
      <Select native aria-label="Language">
        <Select.Option value="ts">TypeScript</Select.Option>
      </Select>,
    );
    expect(screen.getByRole('combobox', { name: 'Language' })).toBeInTheDocument();
    expect(container.querySelector('.kit-field__label')).toBeNull();
  });

  it('matches the documented plain-HTML structure', () => {
    const { container } = render(
      <Select native label="Language" id="language">
        <Select.Option value="ts">TypeScript</Select.Option>
        <Select.Option value="py">Python</Select.Option>
      </Select>,
    );
    const plain = document.createElement('div');
    plain.innerHTML = nativeSelectSnippet;
    expect(shape(container.firstElementChild!)).toEqual(shape(plain.firstElementChild!));
  });
});

describe('NativeSelect', () => {
  it('renders the same native field as Select native', () => {
    const onChange = vi.fn();
    const { container } = render(
      <NativeSelect label="Sounds" defaultValue="on" onChange={onChange}>
        <NativeSelect.Option value="on">On</NativeSelect.Option>
        <NativeSelect.Option value="off">Off</NativeSelect.Option>
      </NativeSelect>,
    );
    const select = screen.getByRole('combobox', { name: 'Sounds' });
    expect(select.tagName).toBe('SELECT');
    expect(select).toHaveValue('on');
    expect(container.firstElementChild).toHaveAttribute('data-native', 'true');
    fireEvent.change(select, { target: { value: 'off' } });
    expect(onChange).toHaveBeenCalledWith('off');
  });

  it('gives each option its own language', () => {
    render(
      <NativeSelect label="Language" defaultValue="de">
        <NativeSelect.Option value="en" lang="en">English</NativeSelect.Option>
        <NativeSelect.Option value="de" lang="de">Deutsch</NativeSelect.Option>
      </NativeSelect>,
    );
    expect(screen.getByRole('option', { name: 'Deutsch' })).toHaveAttribute('lang', 'de');
  });
});
