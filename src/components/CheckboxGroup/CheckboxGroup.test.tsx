import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '../Checkbox';
import { CheckboxGroup } from './CheckboxGroup';

describe('CheckboxGroup', () => {
  it('names and describes the group and reports the chosen values', async () => {
    const onChange = vi.fn();
    render(
      <CheckboxGroup label="Post to" description="Choose accounts." onChange={onChange}>
        <Checkbox value="a" description="Posts as the studio.">
          Studio
        </Checkbox>
        <Checkbox value="b">Shop</Checkbox>
      </CheckboxGroup>,
    );
    const group = screen.getByRole('group', { name: 'Post to' });
    expect(group).toHaveAccessibleDescription('Choose accounts.');
    expect(group).toHaveAttribute('data-orientation', 'vertical');
    const studio = within(group).getByRole('checkbox', { name: 'Studio' });
    // Its own line first; React Aria adds the group's description after it.
    expect(studio).toHaveAccessibleDescription(expect.stringMatching(/^Posts as the studio\./));
    await userEvent.click(studio);
    await userEvent.click(within(group).getByRole('checkbox', { name: 'Shop' }));
    expect(onChange).toHaveBeenLastCalledWith(['a', 'b']);
  });

  it('shows the error under the description and marks the group invalid', () => {
    render(
      <CheckboxGroup label="Post to" description="Choose accounts." error="Choose one.">
        <Checkbox value="a">Studio</Checkbox>
      </CheckboxGroup>,
    );
    const group = screen.getByRole('group', { name: 'Post to' });
    expect(group).toHaveAttribute('data-invalid');
    expect(screen.getByText('Choose one.')).toBeInTheDocument();
    expect(group).toHaveAccessibleDescription(expect.stringContaining('Choose one.'));
  });
});
