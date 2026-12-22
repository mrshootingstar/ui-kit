/**
 * Platform ports: the only ways kit internals reach time, timers, focus and the document.
 * Internals take these as arguments; the public component wrappers inject the browser adapters
 * (src/adapters), and tests inject fakes. Types and contract constants only, no implementations.
 */
/** Today's day in the platform's time zone, as an ISO day (`YYYY-MM-DD`). */
export type DayClock = {
    today: () => string;
};
/** Milliseconds from an arbitrary origin; only differences matter. */
export type Clock = {
    now: () => number;
};
/** Runs `run` once after `ms`; returns a function that cancels it. */
export type Scheduler = {
    after: (ms: number, run: () => void) => () => void;
};
export type FocusPort = {
    /** Whether keyboard focus is inside `container`. */
    isWithin: (container: Element | null) => boolean;
    /** Moves focus to `target` if it is still in the document. */
    moveTo: (target: HTMLElement | null) => void;
    /** When focus enters `container` from `from` (a focus event's related target): that element if it lies outside, else null. */
    enteredFrom: (container: Element, from: EventTarget | null) => HTMLElement | null;
    /** Whether focus moving to `to` (a blur event's related target) leaves `container`. */
    leaves: (container: Element, to: EventTarget | null) => boolean;
    /** Whether a press on `pressed` should move focus to `control`: it is enabled and the press landed outside it. */
    pressFocuses: (control: HTMLElement | null, pressed: EventTarget | null) => control is HTMLElement;
};
/** Writes text to the system clipboard; rejects when the platform refuses (no permission, an insecure page). */
export type ClipboardPort = {
    writeText: (text: string) => Promise<void>;
};
/** Opens a native control's own picker (the platform list, wheel or sheet) where the platform allows it. */
export type PickerPort = {
    open: (control: HTMLSelectElement | null) => void;
};
/** Finds the nearest themed ancestor below the root element, where overlays portal to keep its tokens. */
export type ThemeContainerPort = {
    around: (node: Element | null) => Element | undefined;
};
/** The attributes that scope a theme to a subtree. One source for the components and the token build. */
export declare const themeAttributes: readonly ["data-theme", "data-mode", "data-contrast", "data-density"];
/** How far a large top app bar's band has scrolled under its bar row. */
export type BandPosition = {
    /** Whether the band has scrolled fully under the bar row. */
    collapsed: boolean;
    /** The band's block size in CSS pixels. */
    bandSize: number;
};
/** Watches `band` scroll under `bar` in any scrolling ancestor; calls `onChange` now and on every scroll or resize. Returns a function that stops. */
export type ScrollPort = {
    watchBand: (bar: Element, band: Element, onChange: (position: BandPosition) => void) => () => void;
};
/** Watches an element's inline size in rem (its CSS pixels over the root font size); calls `onChange` now and on every change. Returns a function that stops. */
export type InlineSizePort = {
    watchRem: (element: Element, onChange: (rem: number) => void) => () => void;
};
/** An element's size as a share of another's, in percent of its width and height. */
export type Share = {
    width: number;
    height: number;
};
/** Measures `element` as a share of `within`; calls `onChange` now and whenever either's size changes. Returns a function that stops. */
export type SharePort = {
    watchShare: (element: Element, within: Element, onChange: (share: Share) => void) => () => void;
};
export type ListScrollPort = {
    /** Watches whether `element` shows in its scroller's view; calls `onChange` now and on every change. Returns a function that stops. */
    watchVisible: (element: Element, onChange: (visible: boolean) => void) => () => void;
    /**
     * Notes where `element` sits in the view now and whenever its scroller scrolls. `restore` then scrolls so it sits
     * there again, after content was added above it. Returns `restore` and a function that stops.
     */
    hold: (element: Element) => {
        restore: () => void;
        stop: () => void;
    };
    /** Scrolls `element`'s scrollers until it shows at the top of the view, clear of any scroll padding; `animate` unless the reader asked for reduced motion. */
    bringToTop: (element: Element, animate: boolean) => void;
};
/** Whether a list's scroller has already left its start, such as by a router restoring the page's scroll on Back. */
export type ScrollStartPort = {
    hasScrolled: (element: Element) => boolean;
};
/** Keeps focus clear of a control floating over a list. */
export type FloatingCoverPort = {
    /** Scrolls a focused `target`'s scroller just enough that `cover`, a control floating over the list, hides none of it. */
    keepClear: (target: EventTarget, cover: Element) => void;
};
/** Whether a sideways-scrolling row has more content past its start and its end edges. */
export type RowEdges = {
    start: boolean;
    end: boolean;
};
export type RowScrollPort = {
    /** Watches `row`'s scroll position and size; calls `onChange` now and on every change. Returns a function that stops. */
    watchRow: (row: Element, onChange: (edges: RowEdges) => void) => () => void;
    /** Scrolls `row` alone, never the page, until its first item matching `selector` sits inside it, clear of the row's inline scroll padding. */
    reveal: (row: Element, selector: string) => void;
    /** Scrolls `row` most of its width toward its start or end edge, in its writing direction. */
    page: (row: Element, toward: 'start' | 'end') => void;
};
/** What a row of labels needs to fit its longest words, in CSS pixels at the labels' current size. */
export type WordMeasure = {
    /** The narrowest room any label has on one line. */
    availableWidth: number;
    /** The one-line width of every word in every label. */
    wordWidths: readonly number[];
    /** The root element's font size, which the reader's text size setting scales. */
    rootFontSize: number;
};
/** Measures the words of the labels matching `labels` inside `container`; calls `onChange` now and whenever sizes or fonts change. Returns a function that stops. */
export type WordMeasurePort = {
    watchWords: (container: Element, labels: string, onChange: (measure: WordMeasure) => void) => () => void;
};
/** React Aria's live announcements that name a control by reference, such as a button's pending state. */
export type AnnouncementPort = {
    /**
     * Drops the announcements whose `aria-labelledby` points into `control` (its id or an id inside it), now and once
     * more after React Aria's first-announcement delay. Call it as the control leaves, while it is still in the
     * document, so no announcement is left naming an id that is gone (an unnamed `role="img"`).
     */
    forget: (control: Element) => void;
};
/** A selection inside a text control's value, as UTF-16 offsets: a caret when `start` equals `end`. */
export type TextRange = {
    start: number;
    end: number;
};
/** Reads and sets the selection inside a native text control (a text area or a text input). */
export type TextSelectionPort = {
    /** The control's current selection. */
    read: (control: HTMLTextAreaElement | HTMLInputElement) => TextRange;
    /** Selects `range` in the control, clamped to its value; the platform keeps it while focus is elsewhere. */
    select: (control: HTMLTextAreaElement | HTMLInputElement, range: TextRange) => void;
};
/** Scrolls one scroller alone, never the page. */
export type ScrollWithinPort = {
    /** Scrolls `scroller` until `target`'s top meets `cover`'s bottom: `cover` is a sticky head inside the scroller that would hide it. */
    alignBelow: (scroller: Element, target: Element, cover: Element) => void;
};
