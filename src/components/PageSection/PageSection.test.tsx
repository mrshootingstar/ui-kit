import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { PageSection } from './PageSection';

describe('PageSection', () => {
  it('is a region named by its heading, with the heading before the content', () => {
    render(
      <PageSection title="Account" label="Step 1" className="extra">
        <p>Body</p>
      </PageSection>,
    );
    const region = screen.getByRole('region', { name: 'Account' });
    expect(region).toHaveClass('kit-page-section', 'extra');
    const heading = screen.getByRole('heading', { level: 2, name: 'Account' });
    expect(heading.compareDocumentPosition(screen.getByText('Body')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText('Step 1').compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('takes a heading level and an id', () => {
    render(
      <PageSection title="Account" headingLevel={3} id="account">
        Body
      </PageSection>,
    );
    expect(screen.getByRole('heading', { level: 3 })).toHaveAttribute('id', 'account');
  });

  it('is plain without a tone and a band with one', () => {
    render(
      <>
        <PageSection title="Plain">Body</PageSection>
        <PageSection title="Story" tone="tertiary">
          Body
        </PageSection>
      </>,
    );
    expect(screen.getByRole('region', { name: 'Plain' })).not.toHaveAttribute('data-tone');
    expect(screen.getByRole('region', { name: 'Story' })).toHaveAttribute('data-tone', 'tertiary');
  });

  it('focuses its title through titleRef, which Tab still skips', () => {
    const titleRef = createRef<HTMLHeadingElement>();
    render(
      <PageSection title="Your account" id="settings-account" titleRef={titleRef}>
        Body
      </PageSection>,
    );
    const title = screen.getByRole('heading', { name: 'Your account' });
    expect(title).toHaveAttribute('tabindex', '-1');
    titleRef.current?.focus();
    expect(title).toHaveFocus();
  });

  it('leaves the title out of focus without titleRef', () => {
    render(<PageSection title="Plain">Body</PageSection>);
    expect(screen.getByRole('heading', { name: 'Plain' })).not.toHaveAttribute('tabindex');
  });

  it('parts two plain sections by one section gap, not two: half above the rule and half below (#183)', () => {
    const css = readFileSync(join(import.meta.dirname, 'PageSection.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const plain = css.match(/\.kit-page-section \+ \.kit-page-section \{([^}]*)\}/)![1]!;
    const half = 'calc(var(--kit-comp-page-section-spacing) / 2)';
    expect(plain).toContain(`margin-block-start: ${half}`);
    expect(plain).toContain(`padding-block-start: ${half}`);
    // Beside a band, which has no rule, the whole gap stays.
    for (const selector of ['.kit-page-section[data-tone] + .kit-page-section', '.kit-page-section + .kit-page-section[data-tone]']) {
      const block = css.slice(css.indexOf(`${selector} {`)).split('}')[0]!;
      expect(block).toContain('margin-block-start: var(--kit-comp-page-section-spacing)');
    }
  });

  it('subgrid: marks the section, and its header and body take the grid column lines with the gap inherited (#182)', () => {
    const { container } = render(
      <>
        <PageSection title="Plain">Body</PageSection>
        <PageSection title="On the grid" subgrid>
          Body
        </PageSection>
      </>,
    );
    const [plain, onGrid] = Array.from(container.querySelectorAll('.kit-page-section'));
    expect(plain).not.toHaveAttribute('data-subgrid');
    expect(onGrid).toHaveAttribute('data-subgrid', '');
    const css = readFileSync(join(import.meta.dirname, 'PageSection.css'), 'utf8');
    expect(css).toMatch(/\.kit-page-section\[data-subgrid\] \{[^}]*grid-column: 1 \/ -1;[^}]*grid-template-columns: subgrid;[^}]*column-gap: normal;/);
    expect(css).toMatch(/\.kit-page-section\[data-subgrid\] > \.kit-page-section__body \{[^}]*grid-template-columns: subgrid;/);
  });
});
