import type { ReactNode, Ref } from 'react';
import {
  Label,
  Slider as AriaSlider,
  SliderFill,
  SliderOutput,
  SliderThumb,
  SliderTrack,
} from 'react-aria-components';
import { cx } from '../../internal';

export type SliderProps = {
  /** The visible label; the current value shows at the row's end, formatted by `formatOptions`. */
  label: ReactNode;
  value?: number;
  defaultValue?: number;
  /** Each change while moving. */
  onChange?: (value: number) => void;
  /** The value where the person let go. */
  onChangeEnd?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  formatOptions?: Intl.NumberFormatOptions;
  isDisabled?: boolean;
  /** Form field name. */
  name?: string;
  id?: string;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

/** One value picked along a range. Arrow keys, Page Up/Down, Home and End move the handle. */
export function Slider({ label, className, ...rest }: SliderProps) {
  return (
    <AriaSlider {...rest} className={cx('kit-slider', className)}>
      <Label className="kit-slider__label">{label}</Label>
      <SliderOutput className="kit-slider__output" />
      <SliderTrack className="kit-slider__track">
        <span className="kit-slider__rail">
          <SliderFill className="kit-slider__fill" />
        </span>
        <SliderThumb className="kit-slider__thumb" />
      </SliderTrack>
    </AriaSlider>
  );
}
