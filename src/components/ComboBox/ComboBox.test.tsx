import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog, Modal, ModalOverlay } from 'react-aria-components';
import { describe, expect, it, vi } from 'vitest';
import { ComboBox, type ComboBoxProps } from './ComboBox';

type Extra = Partial<Omit<ComboBoxProps, 'label' | 'aria-label' | 'aria-labelledby'>>;

function Fruits(props: Extra) {
  return (
    <ComboBox label="Fruit" {...props}>
      <ComboBox.Item id="apple">Apple</ComboBox.Item>
      <ComboBox.Item id="banana">Banana</ComboBox.Item>
      <ComboBox.Item id="cherry" isDisabled>
        Cherry
      </ComboBox.Item>
    </ComboBox>
  );
}

describe('ComboBox', () => {
  it('names its input by the label and merges the caller class', () => {
    render(<Fruits className="extra" placeholder="Type a fruit" />);
    const input = screen.getByRole('combobox', { name: /Fruit/ });
    expect(input).toHaveAttribute('placeholder', 'Type a fruit');
    expect(input.closest('.kit-field')).toHaveClass('kit-combo-box', 'extra');
  });

  it('filters by the typed text and reports the picked id', async () => {
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();
    render(<Fruits onSelectionChange={onSelectionChange} />);
    await user.type(screen.getByRole('combobox'), 'ban');
    const listbox = await screen.findByRole('listbox');
    expect(within(listbox).getAllByRole('option').map((option) => option.textContent)).toEqual(['Banana']);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onSelectionChange).toHaveBeenLastCalledWith('banana');
    expect(screen.getByRole('combobox')).toHaveValue('Banana');
  });

  it('marks the chosen item with a check mark, not colour alone', async () => {
    const user = userEvent.setup();
    render(<Fruits defaultSelectedKey="apple" />);
    await user.click(screen.getByRole('button', { name: /Show suggestions/ }));
    const option = await screen.findByRole('option', { name: 'Apple' });
    expect(option).toHaveAttribute('aria-selected', 'true');
    expect(option.querySelector('.kit-combo-box__check')).not.toBeNull();
    expect(screen.getByRole('option', { name: 'Banana' }).querySelector('.kit-combo-box__check')).toBeNull();
  });

  it('shows every item as given with filter none', async () => {
    const user = userEvent.setup();
    render(<Fruits filter="none" />);
    await user.type(screen.getByRole('combobox'), 'zzz');
    expect(within(await screen.findByRole('listbox')).getAllByRole('option')).toHaveLength(3);
  });

  it('shows the empty text when nothing matches', async () => {
    const user = userEvent.setup();
    render(<Fruits emptyText="Nothing found" />);
    await user.type(screen.getByRole('combobox'), 'zzz');
    expect(await screen.findByText('Nothing found', { selector: '.kit-combo-box__empty' })).toBeInTheDocument();
  });

  it('shows a spinner and the loading text while results load', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ComboBox label="Place" isLoading loadingText="Searching" filter="none">
        {[]}
      </ComboBox>,
    );
    expect(container.querySelector('.kit-combo-box')).toHaveAttribute('data-loading', 'true');
    expect(container.querySelector('.kit-spinner')).not.toBeNull();
    await user.type(screen.getByRole('combobox'), 'pa');
    expect(await screen.findByText('Searching', { selector: '.kit-combo-box__empty' })).toBeInTheDocument();
  });

  it('announces loading and no results in an always-mounted status region', async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <ComboBox label="Place" isLoading loadingText="Searching" emptyText="No places" filter="none">
        {[]}
      </ComboBox>,
    );
    const status = screen.getByRole('status');
    expect(status).toHaveClass('kit-combo-box__status');
    expect(status).toHaveTextContent('Searching');
    await user.type(screen.getByRole('combobox'), 'pa');
    rerender(
      <ComboBox label="Place" loadingText="Searching" emptyText="No places" filter="none">
        {[]}
      </ComboBox>,
    );
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent('No places');
    rerender(
      <ComboBox label="Place" loadingText="Searching" emptyText="No places" filter="none">
        <ComboBox.Item id="p">Park</ComboBox.Item>
      </ComboBox>,
    );
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toBeEmptyDOMElement();
  });

  it('keeps the status region readable behind its own list only while the list is open', async () => {
    const user = userEvent.setup();
    render(<Fruits />);
    const status = screen.getByRole('status');
    expect(status).not.toHaveAttribute('data-live-announcer');
    await user.type(screen.getByRole('combobox'), 'a');
    expect(status).toHaveAttribute('data-live-announcer', 'true');
    await user.keyboard('{Escape}');
    expect(status).not.toHaveAttribute('data-live-announcer');
  });

  it('is hidden with the rest of a form when a modal opens over it', () => {
    render(
      <>
        <div data-testid="form" style={{ overflowY: 'auto', maxBlockSize: 200 }}>
          <Fruits />
        </div>
        <ModalOverlay isOpen>
          <Modal>
            <Dialog role="alertdialog" aria-label="Confirm">
              Sure?
            </Dialog>
          </Modal>
        </ModalOverlay>
      </>,
    );
    const form = screen.getByTestId('form');
    expect(form.closest('[aria-hidden="true"], [inert]')).not.toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('opens the list on focus with menuTrigger focus', async () => {
    const user = userEvent.setup();
    render(<Fruits menuTrigger="focus" />);
    await user.tab();
    expect(screen.getByRole('combobox')).toHaveFocus();
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('waits for typing by default', async () => {
    const user = userEvent.setup();
    render(<Fruits />);
    await user.tab();
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('keeps typed text with allowsCustomValue', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Fruits allowsCustomValue />
        <input aria-label="Next" />
      </>,
    );
    await user.type(screen.getByRole('combobox'), 'Kiwi');
    await user.tab();
    expect(screen.getByRole('combobox')).toHaveValue('Kiwi');
  });

  it('restores the chosen text on blur without allowsCustomValue', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Fruits defaultSelectedKey="apple" />
        <input aria-label="Next" />
      </>,
    );
    await user.type(screen.getByRole('combobox'), 'zz');
    await user.tab();
    expect(screen.getByRole('combobox')).toHaveValue('Apple');
  });

  it('heads sections with their titles', async () => {
    const user = userEvent.setup();
    render(
      <ComboBox label="Name">
        <ComboBox.Section title="Saved">
          <ComboBox.Item id="a">Alpha</ComboBox.Item>
        </ComboBox.Section>
        <ComboBox.Section title="From the directory">
          <ComboBox.Item id="b">Beta</ComboBox.Item>
        </ComboBox.Section>
      </ComboBox>,
    );
    await user.click(screen.getByRole('button', { name: /Show suggestions/ }));
    expect(await screen.findByRole('group', { name: 'Saved' })).toHaveClass('kit-combo-box__section');
    expect(screen.getByRole('group', { name: 'From the directory' })).toBeInTheDocument();
  });

  it('uses textValue for rich items', async () => {
    const user = userEvent.setup();
    render(
      <ComboBox label="Person">
        <ComboBox.Item id="p" textValue="Pat Doe">
          <strong>Pat Doe</strong> <span>Team lead</span>
        </ComboBox.Item>
      </ComboBox>,
    );
    await user.type(screen.getByRole('combobox'), 'pat');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(screen.getByRole('combobox')).toHaveValue('Pat Doe');
  });

  it('shows the error in place of the description and marks the field invalid', () => {
    render(<Fruits description="Pick one." error="Choose a fruit." />);
    const field = screen.getByRole('combobox').closest('.kit-field');
    expect(field).toHaveAttribute('data-invalid', 'true');
    expect(screen.getByText('Choose a fruit.')).toBeInTheDocument();
  });

  it('forwards the typing hints to the input', () => {
    render(<Fruits autoCapitalize="words" autoCorrect="off" spellCheck={false} />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('autocapitalize', 'words');
    expect(input).toHaveAttribute('autocorrect', 'off');
    expect(input).toHaveAttribute('spellcheck', 'false');
  });

  it('takes an outside label through aria-label', () => {
    render(
      <ComboBox aria-label="Search fruit">
        <ComboBox.Item id="a">Apple</ComboBox.Item>
      </ComboBox>,
    );
    expect(screen.getByRole('combobox', { name: 'Search fruit' })).toBeInTheDocument();
  });

  it('does not open while disabled', async () => {
    render(<Fruits isDisabled />);
    await userEvent.click(screen.getByRole('button', { name: /Show suggestions/ }));
    expect(screen.queryByRole('listbox')).toBeNull();
  });
});
