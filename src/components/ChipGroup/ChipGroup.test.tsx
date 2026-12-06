import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Chip } from '../Chip';
import { ChipGroup } from './ChipGroup';

const chips = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <Chip key={index} kind="status">
      {`Chip ${index + 1}`}
    </Chip>
  ));

describe('ChipGroup', () => {
  it('folds six or more to the first four and toggles the rest in place, keeping focus', async () => {
    render(<ChipGroup label="Accounts">{chips(7)}</ChipGroup>);
    const list = screen.getByRole('list', { name: 'Accounts' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByText('Chip 5')).toBeNull();
    const toggle = screen.getByRole('button', { name: '+3 more' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', list.id);
    await userEvent.click(toggle);
    expect(within(list).getAllByRole('listitem')).toHaveLength(7);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveTextContent('Show fewer');
    expect(toggle).toHaveFocus();
  });

  it('shows a set under foldFrom whole, with no button', () => {
    render(<ChipGroup label="Accounts">{chips(5)}</ChipGroup>);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('takes its own limits and translated words', () => {
    render(
      <ChipGroup label="Comptes" maxVisible={2} foldFrom={3} moreLabel={(n) => `${n} de plus`} lessLabel="Moins">
        {chips(3)}
      </ChipGroup>,
    );
    expect(screen.getByRole('button', { name: '1 de plus' })).toBeInTheDocument();
  });
});
