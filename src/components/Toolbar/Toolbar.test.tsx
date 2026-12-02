import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../Button';
import { ConnectedButtonGroup } from '../ConnectedButtonGroup';
import { IconButton } from '../IconButton';
import { Toolbar } from './Toolbar';

function Viewer({ orientation }: { orientation?: 'horizontal' | 'vertical' }) {
  return (
    <>
      <button type="button">Before</button>
      <Toolbar label="Zoom" orientation={orientation} className="extra">
        <IconButton icon={<svg />} label="Zoom out" />
        <Button variant="text">100%</Button>
        <IconButton icon={<svg />} label="Zoom in" />
        <Toolbar.Separator />
        <ConnectedButtonGroup label="View" defaultSelectedKeys={['page']} disallowEmptySelection>
          <ConnectedButtonGroup.Item id="page">Page</ConnectedButtonGroup.Item>
          <ConnectedButtonGroup.Item id="spread">Spread</ConnectedButtonGroup.Item>
        </ConnectedButtonGroup>
        <Button variant="text" href="#source">
          Source
        </Button>
      </Toolbar>
      <button type="button">After</button>
    </>
  );
}

describe('Toolbar', () => {
  it('is a named toolbar with the kit and caller classes', () => {
    render(<Viewer />);
    const toolbar = screen.getByRole('toolbar', { name: 'Zoom' });
    expect(toolbar).toHaveClass('kit-toolbar', 'extra');
    expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal');
    expect(toolbar).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('draws the separator across the toolbar', () => {
    const { rerender } = render(<Viewer />);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
    expect(screen.getByRole('separator')).toHaveClass('kit-toolbar__separator');
    rerender(<Viewer orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute('data-orientation', 'horizontal');
  });

  it('keeps a nested ConnectedButtonGroup as a named group inside the toolbar', () => {
    render(<Viewer />);
    expect(screen.getAllByRole('toolbar')).toHaveLength(1);
    expect(screen.getByRole('radiogroup', { name: 'View' })).toBeInTheDocument();
  });

  it('is one tab stop: Tab enters once, arrows walk every tool including the nested group, Tab leaves', async () => {
    const user = userEvent.setup();
    render(<Viewer />);
    await user.click(screen.getByRole('button', { name: 'Before' }));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Zoom out' })).toHaveFocus();
    const order = ['100%', 'Zoom in', 'Page', 'Spread', 'Source'];
    for (const name of order) {
      await user.keyboard('{ArrowRight}');
      expect(screen.getByRole(name === 'Source' ? 'link' : ['Page', 'Spread'].includes(name) ? 'radio' : 'button', { name })).toHaveFocus();
    }
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'Spread' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: 'Page' })).toBeChecked();
    await user.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('radio', { name: 'Spread' })).toHaveFocus();
  });

  it('moves with the up and down arrows when vertical', async () => {
    const user = userEvent.setup();
    render(<Viewer orientation="vertical" />);
    await user.click(screen.getByRole('button', { name: 'Before' }));
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('button', { name: '100%' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: '100%' })).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('button', { name: 'Zoom out' })).toHaveFocus();
  });
});
