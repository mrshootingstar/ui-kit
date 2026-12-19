import { createRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Disclosure } from './Disclosure';

describe('Disclosure', () => {
  it('puts the trigger inside a heading of the given level', () => {
    render(
      <Disclosure title="Details" headingLevel={2} className="extra">
        Body
      </Disclosure>,
    );
    const heading = screen.getByRole('heading', { level: 2 });
    expect(heading).toContainElement(screen.getByRole('button', { name: 'Details' }));
    expect(heading.parentElement).toHaveClass('kit-disclosure', 'extra');
  });

  it('defaults to a level-3 heading', () => {
    render(<Disclosure title="Details">Body</Disclosure>);
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });

  it('opens and closes from a press and from Enter, and reports it', async () => {
    const onExpandedChange = vi.fn();
    const user = userEvent.setup();
    render(
      <Disclosure title="Details" onExpandedChange={onExpandedChange}>
        Body
      </Disclosure>,
    );
    const trigger = screen.getByRole('button', { name: 'Details' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Body')).not.toBeVisible();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Body')).toBeVisible();
    await user.keyboard('{Enter}');
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
  });

  it('keeps the summary and lead visible while closed', () => {
    render(
      <Disclosure title="Basics" summary="12 of 30 done" lead={<p>Lead line</p>}>
        Body
      </Disclosure>,
    );
    expect(screen.getByText('12 of 30 done')).toBeVisible();
    expect(screen.getByText('Lead line')).toBeVisible();
    expect(screen.getByText('Body')).not.toBeVisible();
  });

  it('hands its trigger to triggerRef so focus can move there on arrival', () => {
    const triggerRef = createRef<HTMLButtonElement>();
    render(
      <Disclosure title="Details" triggerRef={triggerRef}>
        Body
      </Disclosure>,
    );
    const trigger = screen.getByRole('button', { name: 'Details' });
    expect(triggerRef.current).toBe(trigger);
    act(() => triggerRef.current?.focus());
    expect(trigger).toHaveFocus();
  });

  it('renders its id on the root, server-side too, and still forwards its ref (#179)', () => {
    const markup = renderToStaticMarkup(
      <Disclosure id="example-section" title="Details">
        <p>Example content</p>
      </Disclosure>,
    );
    expect(markup).toMatch(/^<div[^>]*class="kit-disclosure"[^>]*>/);
    expect(markup.match(/^<div[^>]*>/)![0]).toContain('id="example-section"');
    const ref = createRef<HTMLDivElement>();
    render(
      <Disclosure id="example-section" title="Details" ref={ref}>
        Body
      </Disclosure>,
    );
    expect(ref.current).toBe(document.getElementById('example-section'));
    expect(ref.current).toHaveClass('kit-disclosure');
    expect(screen.getByRole('button', { name: 'Details' }).id).not.toBe('example-section');
  });
});

