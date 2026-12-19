import type { ReactNode, Ref } from 'react';
import {
  Button as AriaButton,
  Disclosure as AriaDisclosure,
  DisclosurePanel,
  Heading,
} from 'react-aria-components';
import { cx, Mark } from '../../internal';

export type DisclosureProps = {
  title: ReactNode;
  isExpanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
  isDisabled?: boolean;
  /** The root element's DOM id, a stable anchor (such as for a link to `#id`); also its key in a disclosure group. */
  id?: string;
  /** One line under the title that stays readable while closed, such as "12 of 30 done". */
  summary?: ReactNode;
  /** Shown under the heading while closed too, such as a progress bar. */
  lead?: ReactNode;
  /** The heading level of the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4;
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  /** The trigger button, for moving focus to the section on arrival (`triggerRef.current.focus()`). */
  triggerRef?: Ref<HTMLButtonElement>;
};

/** Details behind a heading: the heading holds the button that opens and closes the panel. */
export function Disclosure({ title, summary, lead, headingLevel = 3, children, className, triggerRef, ...rest }: DisclosureProps) {
  const { id } = rest;
  return (
    <AriaDisclosure
      {...rest}
      className={cx('kit-disclosure', className)}
      // React Aria keeps `id` as a group key only; the root renders it too, so it is a DOM anchor (#179).
      render={id === undefined ? undefined : (props) => <div {...props} id={id} />}
    >
      <Heading level={headingLevel} className="kit-disclosure__heading">
        <AriaButton ref={triggerRef} slot="trigger" className="kit-disclosure__trigger">
          <span className="kit-disclosure__text">
            <span className="kit-disclosure__title">{title}</span>
            {summary !== undefined && <span className="kit-disclosure__summary">{summary}</span>}
          </span>
          <Mark kind="chevron" className="kit-disclosure__chevron" />
        </AriaButton>
      </Heading>
      {lead !== undefined && <div className="kit-disclosure__lead">{lead}</div>}
      <DisclosurePanel className="kit-disclosure__panel">{children}</DisclosurePanel>
    </AriaDisclosure>
  );
}
