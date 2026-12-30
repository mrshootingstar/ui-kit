import type { ReactNode, Ref } from 'react';
export type PhoneFrameDevice = 'iphone' | 'android';
export type PhoneFrameProps = {
    /** The screen, laid out in the phone's own pixels: 16px here is 16px on the phone, whatever width the frame is given. */
    children: ReactNode;
    /** `iphone` (iPhone 17, 402 by 874) or `android` (Pixel 10, 412 by 924, gesture navigation). */
    device?: PhoneFrameDevice;
    className?: string;
    ref?: Ref<HTMLDivElement>;
};
/** A phone around a screen, with the phone's real proportions, scaled as one piece to the width it is given. */
export declare function PhoneFrame({ children, device, className, ref }: PhoneFrameProps): import("react").JSX.Element;
