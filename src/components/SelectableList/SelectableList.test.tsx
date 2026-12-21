import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SelectableList, type SelectableListProps } from './SelectableList';

function Rows() {
  return (
    <>
      <SelectableList.Item id="north" textValue="North site">
        <SelectableList.Summary>
          North site, 3 items <button type="button">Fix north</button>
        </SelectableList.Summary>
        <SelectableList.Panel>
          <label>
            Note <input />
          </label>
          <button type="button">Save north</button>
        </SelectableList.Panel>
      </SelectableList.Item>
      <SelectableList.Item id="south" textValue="South site">
        <SelectableList.Summary>South site</SelectableList.Summary>
        <SelectableList.Panel>
          <button type="button">Save south</button>
        </SelectableList.Panel>
      </SelectableList.Item>
    </>
  );
}

const renderList = (props: Partial<SelectableListProps> = {}) =>
  render(
    <SelectableList label="Sites" {...props}>
      <Rows />
    </SelectableList>,
  );

const checkbox = (name: string) => screen.getByRole('checkbox', { name });
const opener = (name: string) => screen.getByRole('button', { name });

const interactive = 'a[href], button, input, select, textarea, [role="button"], [role="checkbox"], [tabindex]:not([tabindex="-1"])';

describe('SelectableList', () => {
  it('is a named list whose rows each hold a named checkbox and a named open control', () => {
    const ref = createRef<HTMLDivElement>();
    renderList({ className: 'extra', ref });
    const list = screen.getByRole('list', { name: 'Sites' });
    expect(list.tagName).toBe('UL');
    expect(ref.current).toHaveClass('kit-selectable-list', 'extra');
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    expect(within(rows[0]!).getByRole('checkbox')).toHaveAccessibleName('North site');
    const open = within(rows[0]!).getByRole('button', { name: 'North site' });
    expect(open).toHaveAttribute('aria-expanded', 'false');
    expect(open).toHaveAttribute('aria-controls');
  });

  it('nests no interactive control inside another', async () => {
    const user = userEvent.setup();
    renderList({ allowsMultipleExpanded: true, defaultExpandedKeys: ['north', 'south'] });
    await user.click(checkbox('North site'));
    const controls = [...document.querySelectorAll(interactive)];
    expect(controls).toHaveLength(8);
    const nested = controls.filter((control) => control.parentElement?.closest(interactive));
    expect(nested).toEqual([]);
    const save = screen.getByRole('button', { name: 'Save north' });
    expect(opener('North site')).not.toContainElement(save);
    expect(opener('North site')).not.toContainElement(screen.getByRole('button', { name: 'Fix north' }));
  });

  it('chooses and opens independently by pointer', async () => {
    const onSelectionChange = vi.fn();
    const onExpandedChange = vi.fn();
    const user = userEvent.setup();
    renderList({ onSelectionChange, onExpandedChange });
    await user.click(checkbox('North site'));
    expect(checkbox('North site')).toBeChecked();
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'false');
    expect(onSelectionChange).toHaveBeenLastCalledWith(['north']);
    expect(onExpandedChange).not.toHaveBeenCalled();
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('data-selected', 'true');

    await user.click(opener('South site'));
    expect(opener('South site')).toHaveAttribute('aria-expanded', 'true');
    expect(checkbox('South site')).not.toBeChecked();
    expect(onExpandedChange).toHaveBeenLastCalledWith(['south']);
    expect(onSelectionChange).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Fix north' }));
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'false');
    expect(checkbox('North site')).toBeChecked();
  });

  it('chooses and opens independently by keyboard', async () => {
    const user = userEvent.setup();
    renderList();
    await user.tab();
    expect(checkbox('North site')).toHaveFocus();
    await user.keyboard(' ');
    expect(checkbox('North site')).toBeChecked();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Fix north' })).toHaveFocus();
    await user.tab();
    expect(opener('North site')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
    expect(checkbox('North site')).toBeChecked();
    await user.tab();
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
    await user.keyboard(' ');
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
    expect(checkbox('North site')).toBeChecked();
  });

  it('keeps one row open unless several are allowed', async () => {
    const user = userEvent.setup();
    const { unmount } = renderList();
    await user.click(opener('North site'));
    await user.click(opener('South site'));
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'false');
    unmount();

    const onExpandedChange = vi.fn();
    renderList({ allowsMultipleExpanded: true, onExpandedChange });
    await user.click(opener('North site'));
    await user.click(opener('South site'));
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
    expect(opener('South site')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Save north' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Save south' })).toBeVisible();
    expect(onExpandedChange).toHaveBeenLastCalledWith(['north', 'south']);
  });

  it('starts from the default chosen and open rows (uncontrolled)', () => {
    renderList({ defaultSelectedKeys: ['south'], defaultExpandedKeys: ['south'] });
    expect(checkbox('South site')).toBeChecked();
    expect(checkbox('North site')).not.toBeChecked();
    expect(opener('South site')).toHaveAttribute('aria-expanded', 'true');
  });

  it('follows controlled chosen and open rows', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [chosen, setChosen] = useState<string[]>(['north']);
      const [open, setOpen] = useState<string[]>([]);
      return (
        <>
          <SelectableList label="Sites" selectionMode="multiple" selectedKeys={chosen} onSelectionChange={setChosen} expandedKeys={open} onExpandedChange={setOpen} allowsMultipleExpanded>
            <Rows />
          </SelectableList>
          <output>{`${chosen.join(',')}|${open.join(',')}`}</output>
        </>
      );
    }
    render(<Controlled />);
    expect(checkbox('North site')).toBeChecked();
    await user.click(checkbox('South site'));
    await user.click(checkbox('North site'));
    await user.click(opener('South site'));
    expect(screen.getByRole('status')).toHaveTextContent('south|south');
  });

  it('ignores presses while controlled and the owner keeps its state', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    renderList({ selectedKeys: [], onSelectionChange, expandedKeys: [] });
    await user.click(checkbox('North site'));
    await user.click(opener('North site'));
    expect(onSelectionChange).toHaveBeenLastCalledWith(['north']);
    expect(checkbox('North site')).not.toBeChecked();
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'false');
  });

  it('names the open panel by its row', async () => {
    const user = userEvent.setup();
    renderList();
    await user.click(opener('North site'));
    expect(screen.getByRole('group', { name: 'North site' })).toContainElement(screen.getByRole('button', { name: 'Save north' }));
  });

  it('keeps a disabled row from being chosen by pointer or keyboard, and says so, while its open control and buttons work', async () => {
    const onSelectionChange = vi.fn();
    const onExpandedChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SelectableList label="Sites" onSelectionChange={onSelectionChange} onExpandedChange={onExpandedChange} defaultSelectedKeys={['south']}>
        <SelectableList.Item id="north" textValue="North site" isDisabled>
          <SelectableList.Summary>
            North site <button type="button">Fix north</button>
          </SelectableList.Summary>
          <SelectableList.Panel>
            <button type="button">Save north</button>
          </SelectableList.Panel>
        </SelectableList.Item>
        <SelectableList.Item id="south" textValue="South site">
          <SelectableList.Summary>South site</SelectableList.Summary>
          <SelectableList.Panel>
            <button type="button">Save south</button>
          </SelectableList.Panel>
        </SelectableList.Item>
      </SelectableList>,
    );
    expect(checkbox('North site')).toBeDisabled();
    expect(checkbox('South site')).toBeEnabled();
    expect(screen.getAllByRole('listitem')[0]).toHaveAttribute('data-disabled', 'true');
    expect(screen.getAllByRole('listitem')[1]).not.toHaveAttribute('data-disabled');

    await user.click(checkbox('North site'));
    expect(checkbox('North site')).not.toBeChecked();
    await user.tab();
    expect(checkbox('North site')).not.toHaveFocus();
    checkbox('North site').focus();
    await user.keyboard(' ');
    expect(checkbox('North site')).not.toBeChecked();
    expect(onSelectionChange).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Fix north' }));
    await user.click(opener('North site'));
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
    expect(onExpandedChange).toHaveBeenLastCalledWith(['north']);
    expect(screen.getByRole('button', { name: 'Save north' })).toBeEnabled();
  });

  it('turns off every checkbox when the list is disabled, whatever the rows say, and rows still open', async () => {
    const onSelectionChange = vi.fn();
    const user = userEvent.setup();
    render(
      <SelectableList label="Sites" isDisabled onSelectionChange={onSelectionChange} defaultSelectedKeys={['north']}>
        <SelectableList.Item id="north" textValue="North site" isDisabled={false}>
          <SelectableList.Summary>North site</SelectableList.Summary>
          <SelectableList.Panel>
            <button type="button">Save north</button>
          </SelectableList.Panel>
        </SelectableList.Item>
        <SelectableList.Item id="south" textValue="South site">
          <SelectableList.Summary>South site</SelectableList.Summary>
          <SelectableList.Panel>
            <button type="button">Save south</button>
          </SelectableList.Panel>
        </SelectableList.Item>
      </SelectableList>,
    );
    expect(checkbox('North site')).toBeDisabled();
    expect(checkbox('North site')).toBeChecked();
    expect(checkbox('South site')).toBeDisabled();
    await user.click(checkbox('North site'));
    await user.click(checkbox('South site'));
    expect(onSelectionChange).not.toHaveBeenCalled();
    await user.tab();
    expect(opener('North site')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
  });

  it('gives a row without a panel no open control, and its summary takes the rest of the row', async () => {
    const user = userEvent.setup();
    render(
      <SelectableList label="Sites">
        <SelectableList.Item id="north" textValue="North site">
          <SelectableList.Summary>
            North site <button type="button">Fix north</button>
          </SelectableList.Summary>
        </SelectableList.Item>
        <SelectableList.Item id="south" textValue="South site">
          <SelectableList.Summary>South site</SelectableList.Summary>
          <SelectableList.Panel>
            <button type="button">Save south</button>
          </SelectableList.Panel>
        </SelectableList.Item>
      </SelectableList>,
    );
    const [north, south] = screen.getAllByRole('listitem');
    expect(within(north!).queryByRole('button', { name: 'North site' })).toBeNull();
    expect(within(north!).getAllByRole('button')).toHaveLength(1);
    expect(north!.querySelector('.kit-selectable-list-item__trigger, .kit-selectable-list-item__chevron, [aria-expanded]')).toBeNull();
    expect(north).not.toHaveAttribute('data-expandable');
    expect(south).toHaveAttribute('data-expandable', 'true');
    expect(within(south!).getByRole('button', { name: 'South site' })).toHaveAttribute('aria-expanded', 'false');

    await user.tab();
    expect(checkbox('North site')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Fix north' })).toHaveFocus();
    await user.tab();
    expect(checkbox('South site')).toHaveFocus();
    await user.click(checkbox('North site'));
    expect(checkbox('North site')).toBeChecked();
  });

  it('follows isExpandable over the children, for a panel inside a fragment', () => {
    render(
      <SelectableList label="Sites">
        <SelectableList.Item id="north" textValue="North site" isExpandable>
          <>
            <SelectableList.Summary>North site</SelectableList.Summary>
            <SelectableList.Panel>
              <button type="button">Save north</button>
            </SelectableList.Panel>
          </>
        </SelectableList.Item>
        <SelectableList.Item id="south" textValue="South site" isExpandable={false}>
          <SelectableList.Summary>South site</SelectableList.Summary>
          <SelectableList.Panel>
            <button type="button">Save south</button>
          </SelectableList.Panel>
        </SelectableList.Item>
      </SelectableList>,
    );
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'South site' })).toBeNull();
  });

  it('never shows a row open that has nothing to open, even with its id left in expandedKeys', async () => {
    const user = userEvent.setup();
    // A row whose panel shows only while it is chosen, as in a post composer.
    function Composer() {
      const [chosen, setChosen] = useState<string[]>(['north']);
      const [open, setOpen] = useState<string[]>(['north']);
      return (
        <SelectableList label="Sites" selectedKeys={chosen} onSelectionChange={setChosen} expandedKeys={open} onExpandedChange={setOpen}>
          <SelectableList.Item id="north" textValue="North site">
            <SelectableList.Summary>North site</SelectableList.Summary>
            {chosen.includes('north') && (
              <SelectableList.Panel>
                <button type="button">Save north</button>
              </SelectableList.Panel>
            )}
          </SelectableList.Item>
        </SelectableList>
      );
    }
    render(<Composer />);
    const row = screen.getByRole('listitem');
    const frame = () => row.querySelector('.kit-selectable-list-item__disclosure')!;
    expect(frame()).toHaveAttribute('data-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Save north' })).toBeVisible();

    await user.click(checkbox('North site'));
    expect(row).not.toHaveAttribute('data-expandable');
    expect(frame()).not.toHaveAttribute('data-expanded');
    expect(row.querySelector('[data-expanded]')).toBeNull();
    expect(screen.queryByRole('button', { name: 'North site' })).toBeNull();

    await user.click(checkbox('North site'));
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
    expect(frame()).toHaveAttribute('data-expanded', 'true');
  });

  it('renders no panel in a row set not to open, whatever expandedKeys says', () => {
    render(
      <SelectableList label="Sites" defaultExpandedKeys={['north']}>
        <SelectableList.Item id="north" textValue="North site" isExpandable={false}>
          <SelectableList.Summary>North site</SelectableList.Summary>
          <SelectableList.Panel>
            <button type="button">Save north</button>
          </SelectableList.Panel>
        </SelectableList.Item>
      </SelectableList>,
    );
    expect(screen.getByRole('listitem').querySelector('[data-expanded]')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Save north', hidden: true })).toBeNull();
  });

  it('keeps the same focused checkbox as a row gains and loses its panel by keyboard', async () => {
    const user = userEvent.setup();
    function Composer() {
      const [chosen, setChosen] = useState<string[]>([]);
      return (
        <SelectableList label="Sites" selectedKeys={chosen} onSelectionChange={setChosen} expandedKeys={['north']}>
          <SelectableList.Item id="north" textValue="North site">
            <SelectableList.Summary>North site</SelectableList.Summary>
            {chosen.includes('north') && (
              <SelectableList.Panel>
                <button type="button">Save north</button>
              </SelectableList.Panel>
            )}
          </SelectableList.Item>
        </SelectableList>
      );
    }
    render(<Composer />);
    const row = screen.getByRole('listitem');
    const box = checkbox('North site');
    await user.tab();
    expect(box).toHaveFocus();
    expect(row.querySelector('[data-expanded]')).toBeNull();

    await user.keyboard(' ');
    expect(checkbox('North site')).toBe(box);
    expect(box).toHaveFocus();
    expect(box).toBeChecked();
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Save north' })).toBeVisible();

    await user.keyboard(' ');
    expect(checkbox('North site')).toBe(box);
    expect(box).toHaveFocus();
    expect(box).not.toBeChecked();
    expect(screen.queryByRole('button', { name: 'North site' })).toBeNull();
    expect(row.querySelector('[data-expanded]')).toBeNull();
  });

  it('hides a panel that mounts in a closed row, however late, and opens the row when find-in-page reveals it (#200)', async () => {
    const user = userEvent.setup();
    function Composer() {
      const [chosen, setChosen] = useState<string[]>([]);
      const [open, setOpen] = useState<string[]>([]);
      return (
        <SelectableList label="Sites" selectedKeys={chosen} onSelectionChange={setChosen} expandedKeys={open} onExpandedChange={setOpen}>
          <SelectableList.Item id="north" textValue="North site">
            <SelectableList.Summary>North site</SelectableList.Summary>
            {chosen.includes('north') && (
              <SelectableList.Panel>
                <button type="button">Save north</button>
              </SelectableList.Panel>
            )}
          </SelectableList.Item>
        </SelectableList>
      );
    }
    render(<Composer />);
    const row = screen.getByRole('listitem');
    const panel = () => row.querySelector('.kit-selectable-list-item__panel')!;
    const box = checkbox('North site');
    await user.tab();
    await user.keyboard(' ');
    expect(box).toHaveFocus();
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'false');
    expect(panel()).toHaveAttribute('hidden', 'until-found');
    expect(screen.queryByRole('button', { name: 'Save north' })).toBeNull();

    await user.click(opener('North site'));
    expect(panel()).not.toHaveAttribute('hidden');
    expect(screen.getByRole('button', { name: 'Save north' })).toBeVisible();

    await user.click(opener('North site'));
    expect(panel()).toHaveAttribute('hidden', 'until-found');

    panel().removeAttribute('hidden');
    act(() => {
      panel().dispatchEvent(new Event('beforematch'));
    });
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Save north' })).toBeVisible();
  });

  it('marks an end-pointing open indicator on the list, and nothing by default (#212)', async () => {
    const user = userEvent.setup();
    const { container, rerender } = renderList();
    const list = container.querySelector('.kit-selectable-list')!;
    expect(list).not.toHaveAttribute('data-open-indicator');
    rerender(
      <SelectableList label="Sites" openIndicator="end">
        <Rows />
      </SelectableList>,
    );
    expect(list).toHaveAttribute('data-open-indicator', 'end');
    expect(container.querySelectorAll('.kit-selectable-list-item__chevron')).toHaveLength(2);
    await user.click(opener('North site'));
    expect(opener('North site')).toHaveAttribute('aria-expanded', 'true');
  });

  it('turns an end chevron toward the inline end, mirrored in right-to-left text, and down when open (#212)', () => {
    const css = readFileSync(join(import.meta.dirname, 'SelectableList.css'), 'utf8');
    const end = '.kit-selectable-list[data-open-indicator="end"]';
    expect(css).toContain(`${end} .kit-selectable-list-item__chevron {\n    transform: rotate(-0.25turn);`);
    expect(css).toContain(`${end} .kit-selectable-list-item__chevron:dir(rtl) {\n    transform: rotate(0.25turn);`);
    expect(css).toContain(`${end} .kit-selectable-list-item__disclosure[data-expanded] .kit-selectable-list-item__chevron {\n    transform: none;`);
  });
});
