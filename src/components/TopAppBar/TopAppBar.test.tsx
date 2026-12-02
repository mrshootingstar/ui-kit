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
