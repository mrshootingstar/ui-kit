import type { ReactNode } from 'react';
import { type CalloutProps } from '../Callout';
export type BannerProps = CalloutProps & {
    /** A dismiss control at the far end, such as an `IconButton` with a close icon; the app removes the banner. */
    closeAction?: ReactNode;
};
/**
 * A full-width message under a page title: a Callout with an optional dismiss control after its one
 * action. Give it an `icon` and words; the tone is never carried by colour alone.
 */
export declare function Banner({ action, closeAction, className, ...rest }: BannerProps): import("react").JSX.Element;
