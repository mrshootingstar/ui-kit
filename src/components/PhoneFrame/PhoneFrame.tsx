import type { CSSProperties, ReactNode, Ref } from 'react';
import { cx } from '../../internal';

export type PhoneFrameDevice = 'iphone' | 'android';

export type PhoneFrameProps = {
  /** The screen, laid out in the phone's own pixels: 16px here is 16px on the phone, whatever width the frame is given. */
  children: ReactNode;
  /** `iphone` (iPhone 17, 402 by 874) or `android` (Pixel 10, 412 by 924, gesture navigation). */
  device?: PhoneFrameDevice;
  className?: string;
  ref?: Ref<HTMLDivElement>;
};

type Geometry = {
  width: number;
  height: number;
  safeTop: number;
  safeBottom: number;
  corner: number;
  bezel: number;
  camera: { top: number; width: number; height: number };
  homeBar: { bottom: number; width: number; height: number };
};

/** Portrait, in CSS pixels. Screen sizes and safe areas are the makers' figures; the bezel, the corner and the iPhone camera are close approximations. */
const devices: Record<PhoneFrameDevice, Geometry> = {
  iphone: {
    width: 402,
    height: 874,
    safeTop: 62,
    safeBottom: 34,
    corner: 55,
    bezel: 14,
    camera: { top: 14, width: 122, height: 36 },
    homeBar: { bottom: 8, width: 140, height: 5 },
  },
  android: {
    width: 412,
    height: 924,
    safeTop: 54,
    safeBottom: 24,
    corner: 50,
    bezel: 11,
    camera: { top: 17, width: 32, height: 32 },
    homeBar: { bottom: 10, width: 108, height: 4 },
  },
};

const px = (value: number) => `${value}px`;

function frameStyle({ width, height, safeTop, safeBottom, bezel, camera, homeBar }: Geometry) {
  const outerWidth = width + 2 * bezel;
  const outerHeight = height + 2 * bezel;
  return {
    aspectRatio: `${outerWidth} / ${outerHeight}`,
    '--kit-comp-phone-frame-safe-top': px(safeTop),
    '--kit-comp-phone-frame-safe-bottom': px(safeBottom),
    '--_kit-phone-frame-width': px(outerWidth),
    '--_kit-phone-frame-height': px(outerHeight),
    '--_kit-phone-frame-bezel': px(bezel),
    '--_kit-phone-frame-camera-top': px(camera.top),
    '--_kit-phone-frame-camera-width': px(camera.width),
    '--_kit-phone-frame-camera-height': px(camera.height),
    '--_kit-phone-frame-bar-bottom': px(homeBar.bottom),
    '--_kit-phone-frame-bar-width': px(homeBar.width),
    '--_kit-phone-frame-bar-height': px(homeBar.height),
  } as CSSProperties;
}

/** A phone around a screen, with the phone's real proportions, scaled as one piece to the width it is given. */
export function PhoneFrame({ children, device = 'iphone', className, ref }: PhoneFrameProps) {
  const geometry = devices[device];
  // The phone's own outline, measured per device; not a kit corner, so not a shape token.
  const outline = { borderRadius: geometry.corner + geometry.bezel };
  const glass = { borderRadius: geometry.corner };
  return (
    <div ref={ref} className={cx('kit-phone-frame', className)} data-device={device} style={frameStyle(geometry)}>
      <div className="kit-phone-frame__body" style={outline}>
        <div className="kit-phone-frame__screen" style={glass}>{children}</div>
        <span className="kit-phone-frame__camera" style={glass} aria-hidden="true" />
        <span className="kit-phone-frame__home-bar" style={glass} aria-hidden="true" />
      </div>
    </div>
  );
}
