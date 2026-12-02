import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../Button';
import { BottomAppBar } from './BottomAppBar';

describe('BottomAppBar', () => {
  it('is a named toolbar with the primary action last', () => {
    render(
      <BottomAppBar label="Card actions" className="extra" primary={<Button>Save</Button>}>
        <Button variant="text">Undo</Button>
      </BottomAppBar>,
    );
    const toolbar = screen.getByRole('toolbar', { name: 'Card actions' });
    expect(toolbar).toHaveClass('kit-bottom-app-bar', 'extra');
    const buttons = screen.getAllByRole('button').map((button) => button.textContent);
    expect(buttons).toEqual(['Undo', 'Save']);
  });

  it('moves between its actions with the arrow keys', async () => {
    const user = userEvent.setup();
    render(
      <BottomAppBar label="Tools" primary={<Button>Done</Button>}>
        <Button variant="text">Bold</Button>
        <Button variant="text">Italic</Button>
      </BottomAppBar>,
    );
    await user.tab();
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus();
  });
});
