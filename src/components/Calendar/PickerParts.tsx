import type { ReactNode } from 'react';
import { Button as AriaButton, Dialog, Group, Popover } from 'react-aria-components';
import { cx, FieldLabel, Mark, type FieldClasses } from '../../internal';

export const pickerClasses: FieldClasses = {
  label: 'kit-date-picker__label',
  required: 'kit-date-picker__required',
  description: 'kit-date-picker__description',
  error: 'kit-date-picker__error',
};

/** The filled container with the segments and the button that opens the calendar. */
export function PickerField({ label, isRequired, requiredLabel, icon, calendarLabel, children }: {
  label: ReactNode;
  isRequired?: boolean;
  requiredLabel: string;
  icon: ReactNode;
  calendarLabel: string;
  children: ReactNode;
}) {
  return (
    <Group className={cx('kit-date-picker__container', 'kit-field__container')}>
      <div className="kit-date-picker__value">
        {label !== undefined && (
          <FieldLabel classes={pickerClasses} isRequired={isRequired} requiredLabel={requiredLabel}>
            {label}
          </FieldLabel>
        )}
        <div className="kit-date-picker__inputs">{children}</div>
      </div>
      <AriaButton className="kit-date-picker__button" aria-label={calendarLabel}>
        {icon ?? <Mark kind="chevron" className="kit-date-picker__chevron" />}
      </AriaButton>
    </Group>
  );
}

/** The calendar popover, portalled into the field's theme boundary once that is measured. */
export function PickerPopover({ boundary, isMeasured, children }: { boundary: Element | undefined; isMeasured: boolean; children: ReactNode }) {
  if (!isMeasured) return null;
  return (
    <Popover className="kit-date-picker__popover" offset={0} placement="bottom start" UNSTABLE_portalContainer={boundary}>
      <Dialog className="kit-date-picker__dialog">{children}</Dialog>
    </Popover>
  );
}
