import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { IconButton } from '../IconButton';
import { Tooltip } from './Tooltip';

describe('Tooltip', () => {
  it('shows on keyboard focus, describes the control and hides with Escape', async () => {
    const user = userEvent.setup();
    render(
      <Tooltip label="Adds a picture" className="extra">
        <IconButton icon={<svg />} label="Picture" />
      </Tooltip>,
    );
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.tab();
    const tooltip = await screen.findByRole('tooltip');
    expect(tooltip).toHaveClass('kit-tooltip', 'extra');
    expect(tooltip).toHaveTextContent('Adds a picture');
    expect(screen.getByRole('button', { name: 'Picture' })).toHaveAttribute('aria-describedby', tooltip.id);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});
