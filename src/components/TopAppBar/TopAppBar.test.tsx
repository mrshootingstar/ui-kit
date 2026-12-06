import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TopAppBar } from './TopAppBar';

describe('TopAppBar', () => {
  it('is a banner whose title is the heading', () => {
    render(<TopAppBar title="Library" className="extra" />);
    expect(screen.getByRole('banner')).toHaveClass('kit-top-app-bar', 'extra');
    expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toHaveClass('kit-top-app-bar__title');
  });

  it('places the navigation action before the title and the actions after it', () => {
    render(
      <TopAppBar
        title="Settings"
        headingLevel={2}
        leading={<button type="button">Back</button>}
        actions={<button type="button">Search</button>}
      />,
    );
    const [back, search] = screen.getAllByRole('button');
    const heading = screen.getByRole('heading', { level: 2 });
    expect(back).toHaveAccessibleName('Back');
    expect(back!.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(heading.compareDocumentPosition(search!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('TopAppBar title as a label', () => {
  it('is plain text with titleAs="label" and carries its hide threshold', () => {
    const { container } = render(<TopAppBar title="Week" titleAs="label" hideTitleBelow="24rem" />);
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.getByText('Week')).toHaveClass('kit-top-app-bar__title');
    const bar = container.querySelector('.kit-top-app-bar') as HTMLElement;
    expect(bar).toHaveAttribute('data-hide-title');
    expect(bar.style.getPropertyValue('--_kit-top-app-bar-hide-title-below')).toBe('24rem');
  });
});
