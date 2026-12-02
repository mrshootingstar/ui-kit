import { useContext, type Ref } from 'react';
import { DateFieldStateContext, DateInput, DateSegment, TimeFieldStateContext } from 'react-aria-components';

type Props = {
  /** Receives the first editable segment, so a press on the field's padding can focus it. */
  firstRef?: Ref<HTMLDivElement>;
  slot?: 'start' | 'end';
};

/** The editable segments of a date or time, one focusable spin button per part (React Aria `DateInput`). */
export function Segments({ firstRef, slot }: Props) {
  const dateState = useContext(DateFieldStateContext);
  const timeState = useContext(TimeFieldStateContext);
  const firstType = (dateState ?? timeState)?.segments.find((segment) => segment.isEditable)?.type;
  return (
    <DateInput slot={slot} className="kit-date-field__input">
      {(segment) => (
        <DateSegment
          segment={segment}
          ref={firstRef && segment.type === firstType ? firstRef : undefined}
          className="kit-date-field__segment"
        />
      )}
    </DateInput>
  );
}
