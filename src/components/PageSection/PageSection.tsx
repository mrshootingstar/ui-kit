import { useId, type ReactNode, type Ref } from 'react';
import { Heading } from 'react-aria-components';
import { cx } from '../../internal';

/** A band on that role's container, with its on-container role for all text, title included. */
export type PageSectionTone = 'secondary' | 'tertiary';

export type PageSectionProps = {
  title: ReactNode;
  /** A short line above the title, such as a step or a category. */
  label?: ReactNode;
  /** The heading's id, for links to the section; generated when left out. */
  id?: string;
  headingLevel?: 2 | 3 | 4;
  /** Sets the section on a full-width band to part it from the page; plain when left out. */
  tone?: PageSectionTone;
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLElement>;
  /**
   * The title heading, for moving focus to the section on arrival (`titleRef.current.focus()`).
   * The title takes `tabIndex={-1}` with it, so script can focus it while Tab still skips it.
   */
  titleRef?: Ref<HTMLHeadingElement>;
  /**
   * Opt-in: inside a `Grid` (or a subgrid `Grid.Item`), the section spans the grid and its header and body take the
   * grid's own column lines (`grid-template-columns: subgrid`), gaps inherited; place the content in `Grid.Item`s.
   * Under comfort it stacks like the grid.
   */
  subgrid?: boolean;
};

/**
 * A page section: its label and title sit above its content on the same column edge at every
 * width, in DOM order. Consecutive sections are parted by a rule.
 */
export function PageSection({ title, label, id, headingLevel = 2, tone, children, className, ref, titleRef, subgrid }: PageSectionProps) {
  const generated = useId();
  const headingId = id ?? generated;
  return (
    <section ref={ref} aria-labelledby={headingId} className={cx('kit-page-section', className)} data-tone={tone} data-subgrid={subgrid ? '' : undefined}>
      <div className="kit-page-section__header">
        {label !== undefined && <p className="kit-page-section__label">{label}</p>}
        <Heading ref={titleRef} id={headingId} level={headingLevel} tabIndex={titleRef ? -1 : undefined} className="kit-page-section__title">
          {title}
        </Heading>
      </div>
      <div className="kit-page-section__body">{children}</div>
    </section>
  );
}
