import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Chip } from './Chip';

describe('Chip', () => {
  it('a filter chip toggles and shows a check mark while selected', async () => {
    const onChange = vi.fn();
    render(
      <Chip kind="filter" onChange={onChange} className="extra">
        Unread
      </Chip>,
    );
    const chip = screen.getByRole('button', { name: 'Unread' });
    expect(chip).toHaveClass('kit-chip', 'extra');
    expect(chip).toHaveAttribute('data-kind', 'filter');
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(chip.querySelector('[data-mark="check"]')).toBeNull();
    await userEvent.click(chip);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(chip.querySelector('[data-mark="check"]')).not.toBeNull();
  });

  it('an assist chip presses from pointer and keyboard', async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(
      <Chip kind="assist" onPress={onPress}>
        Add
      </Chip>,
    );
    await user.click(screen.getByRole('button', { name: 'Add' }));
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it('a link chip is a link', () => {
    render(
      <Chip kind="link" href="/guide">
        Guide
      </Chip>,
    );
    const link = screen.getByRole('link', { name: 'Guide' });
    expect(link).toHaveAttribute('href', '/guide');
    expect(link).toHaveAttribute('data-kind', 'link');
  });

  it('hides its icons from assistive technology', () => {
    render(
      <Chip kind="assist" iconStart={<svg data-testid="start" />}>
        Add
      </Chip>,
    );
    expect(screen.getByTestId('start').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('does not act while disabled', async () => {
    const onPress = vi.fn();
    render(
      <Chip kind="assist" onPress={onPress} isDisabled>
        Add
      </Chip>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });

  it('a status chip is plain text with a decorative icon, in its status role', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Chip kind="status" status="warning" icon={<svg data-testid="icon" />} className="extra">
        Few left
      </Chip>,
    );
    const chip = container.firstElementChild!;
    expect(chip.tagName).toBe('SPAN');
    expect(chip).toHaveClass('kit-chip', 'extra');
    expect(chip).toHaveAttribute('data-kind', 'status');
    expect(chip).toHaveAttribute('data-status', 'warning');
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button')).toBeNull();
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('a status chip is neutral by default', () => {
    const { container } = render(<Chip kind="status">Draft</Chip>);
    expect(container.firstElementChild).toHaveAttribute('data-status', 'neutral');
  });

  it.each(['primary', 'tertiary'] as const)('a status chip takes the %s tag tone', (status) => {
    const { container } = render(
      <Chip kind="status" status={status}>
        New
      </Chip>,
    );
    expect(container.firstElementChild).toHaveAttribute('data-status', status);
  });
});
