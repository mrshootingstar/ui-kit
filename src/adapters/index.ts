/**
 * Browser adapters for the platform ports. Imported only by the public component wrappers,
 * which inject them into internals. Each touches browser globals only when called.
 */
import { getLocalTimeZone, today } from '@internationalized/date';
import { themeAttributes, type AnnouncementPort, type ClipboardPort, type Clock, type DayClock, type FloatingCoverPort, type FocusPort, type InlineSizePort, type SharePort, type ListScrollPort, type PickerPort, type RowEdges, type RowScrollPort, type Scheduler, type ScrollPort, type ScrollStartPort, type ScrollWithinPort, type TextSelectionPort, type ThemeContainerPort, type WordMeasure, type WordMeasurePort } from '../ports';

export const browserClock: Clock = { now: () => Date.now() };

export const browserDayClock: DayClock = { today: () => today(getLocalTimeZone()).toString() };

export const browserScheduler: Scheduler = {
  after: (ms, run) => {
    const timer = setTimeout(run, ms);
    return () => clearTimeout(timer);
  },
};

export const browserFocus: FocusPort = {
  isWithin: (container) => Boolean(container?.contains(container.ownerDocument.activeElement)),
  moveTo: (target) => {
    if (target?.isConnected) target.focus();
  },
  enteredFrom: (container, from) => (from instanceof HTMLElement && !container.contains(from) ? from : null),
  leaves: (container, to) => !(to instanceof Node && container.contains(to)),
  pressFocuses: (control, pressed): control is HTMLElement =>
    Boolean(control && !control.matches(':disabled') && !(pressed instanceof Node && control.contains(pressed))),
};

export const browserClipboard: ClipboardPort = {
  writeText: async (text) => {
    await navigator.clipboard.writeText(text);
  },
};

export const browserPicker: PickerPort = {
  open: (control) => {
    try {
      control?.showPicker?.();
    } catch {
      // Not allowed here (no user activation, or a cross-origin frame): focus alone remains, and the keyboard opens it.
    }
  },
};

const boundarySelector = themeAttributes.map((name) => `[${name}]`).join(', ');

export const browserThemeContainer: ThemeContainerPort = {
  around: (node) => {
    const boundary = node?.closest(boundarySelector);
    return boundary && boundary !== node?.ownerDocument.documentElement ? boundary : undefined;
  },
};

export const browserScroll: ScrollPort = {
  watchBand: (bar, band, onChange) => {
    const document = band.ownerDocument;
    const view = document.defaultView;
    const measure = () => {
      const barBox = bar.getBoundingClientRect();
      const bandBox = band.getBoundingClientRect();
      onChange({ collapsed: bandBox.height > 0 && bandBox.bottom <= barBox.bottom + 1, bandSize: bandBox.height });
    };
    let frame = 0;
    const schedule = () => {
      if (frame || !view) return;
      frame = view.requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    // Scroll events do not bubble, but a capturing listener on the document hears every scrolling ancestor.
    document.addEventListener('scroll', schedule, { capture: true, passive: true });
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : undefined;
    resize?.observe(bar);
    resize?.observe(band);
    measure();
    return () => {
      document.removeEventListener('scroll', schedule, { capture: true });
      resize?.disconnect();
      if (frame) view?.cancelAnimationFrame(frame);
    };
  },
};

export const browserShare: SharePort = {
  watchShare: (element, within, onChange) => {
    const measure = () => {
      const box = element.getBoundingClientRect();
      const outer = within.getBoundingClientRect();
      if (outer.width > 0 && outer.height > 0) onChange({ width: (box.width / outer.width) * 100, height: (box.height / outer.height) * 100 });
    };
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined;
    resize?.observe(element);
    resize?.observe(within);
    measure();
    return () => resize?.disconnect();
  },
};

export const browserInlineSize: InlineSizePort = {
  watchRem: (element, onChange) => {
    const view = element.ownerDocument.defaultView;
    const measure = () => {
      const root = view ? parseFloat(view.getComputedStyle(element.ownerDocument.documentElement).fontSize) : NaN;
      onChange(element.getBoundingClientRect().width / (root || 16));
    };
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined;
    resize?.observe(element);
    resize?.observe(element.ownerDocument.documentElement);
    measure();
    return () => resize?.disconnect();
  },
};

function scrollerOf(element: Element): Element | null {
  const view = element.ownerDocument.defaultView;
  for (let node = element.parentElement; node; node = node.parentElement) {
    const overflow = view?.getComputedStyle(node).overflowY;
    if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight) return node;
  }
  return element.ownerDocument.scrollingElement;
}

export const browserListScroll: ListScrollPort = {
  watchVisible: (element, onChange) => {
    if (typeof IntersectionObserver !== 'function') {
      onChange(true);
      return () => undefined;
    }
    const observer = new IntersectionObserver((records) => onChange(records.some((record) => record.isIntersecting)));
    observer.observe(element);
    return () => observer.disconnect();
  },
  hold: (element) => {
    const document = element.ownerDocument;
    let top = element.getBoundingClientRect().top;
    const note = () => {
      top = element.getBoundingClientRect().top;
    };
    document.addEventListener('scroll', note, { capture: true, passive: true });
    return {
      restore: () => {
        const moved = element.getBoundingClientRect().top - top;
        if (Math.abs(moved) >= 1) scrollerOf(element)?.scrollBy({ top: moved, behavior: 'instant' });
        note();
      },
      stop: () => document.removeEventListener('scroll', note, { capture: true }),
    };
  },
  bringToTop: (element, animate) => {
    const reduced = element.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView?.({ block: 'start', behavior: animate && !reduced ? 'smooth' : 'instant' });
  },
};

export const browserScrollStart: ScrollStartPort = {
  hasScrolled: (element) => (scrollerOf(element)?.scrollTop ?? 0) > 0,
};

export const browserFloatingCover: FloatingCoverPort = {
  keepClear: (target, cover) => {
    if (!(target instanceof Element) || cover.contains(target)) return;
    const element = target;
    const item = element.getBoundingClientRect();
    const over = cover.getBoundingClientRect();
    const overlaps = item.bottom > over.top && item.top < over.bottom && item.right > over.left && item.left < over.right;
    if (overlaps) scrollerOf(element)?.scrollBy({ top: item.bottom - over.top, behavior: 'instant' });
  },
};

const isRtl = (row: Element) => row.ownerDocument.defaultView?.getComputedStyle(row).direction === 'rtl';

function rowEdges(row: Element): RowEdges {
  // In a right-to-left row scrollLeft runs from 0 at the start to negative values toward the end.
  const fromStart = Math.abs(row.scrollLeft);
  const room = row.scrollWidth - row.clientWidth;
  return { start: fromStart > 1, end: fromStart < room - 1 };
}

const smooth = (row: Element): ScrollBehavior =>
  row.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

export const browserRowScroll: RowScrollPort = {
  watchRow: (row, onChange) => {
    const view = row.ownerDocument.defaultView;
    let frame = 0;
    const schedule = () => {
      if (frame || !view) return;
      frame = view.requestAnimationFrame(() => {
        frame = 0;
        onChange(rowEdges(row));
      });
    };
    row.addEventListener('scroll', schedule, { passive: true });
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : undefined;
    resize?.observe(row);
    for (const child of row.children) resize?.observe(child);
    onChange(rowEdges(row));
    return () => {
      row.removeEventListener('scroll', schedule);
      resize?.disconnect();
      if (frame) view?.cancelAnimationFrame(frame);
    };
  },
  reveal: (row, selector) => {
    const item = row.querySelector(selector);
    if (!item) return;
    const style = row.ownerDocument.defaultView?.getComputedStyle(row);
    const padStart = parseFloat(style?.scrollPaddingInlineStart ?? '') || 0;
    const padEnd = parseFloat(style?.scrollPaddingInlineEnd ?? '') || 0;
    const [padLeft, padRight] = isRtl(row) ? [padEnd, padStart] : [padStart, padEnd];
    const rowBox = row.getBoundingClientRect();
    const box = item.getBoundingClientRect();
    if (box.left < rowBox.left + padLeft) row.scrollBy?.({ left: box.left - rowBox.left - padLeft, behavior: 'auto' });
    else if (box.right > rowBox.right - padRight) row.scrollBy?.({ left: box.right - rowBox.right + padRight, behavior: 'auto' });
  },
  page: (row, toward) => {
    const step = row.clientWidth * 0.8;
    const startIsLeft = !isRtl(row);
    const left = (toward === 'start') === startIsLeft ? -step : step;
    row.scrollBy({ left, behavior: smooth(row) });
  },
};

function measureWords(container: Element, labels: string): WordMeasure {
  const document = container.ownerDocument;
  const view = document.defaultView;
  let availableWidth = Infinity;
  const wordWidths: number[] = [];
  for (const label of container.querySelectorAll(labels)) {
    const room = label.parentElement;
    if (room && view) {
      const style = view.getComputedStyle(room);
      availableWidth = Math.min(availableWidth, room.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd));
    }
    // A probe inside the label inherits its font, weight and tracking; it never takes part in layout.
    const probe = document.createElement('span');
    probe.style.cssText = 'position: absolute; visibility: hidden; white-space: nowrap;';
    label.append(probe);
    for (const word of (label.textContent ?? '').split(/\s+/).filter(Boolean)) {
      probe.textContent = word;
      wordWidths.push(probe.getBoundingClientRect().width);
    }
    probe.remove();
  }
  const rootFontSize = view ? parseFloat(view.getComputedStyle(document.documentElement).fontSize) : NaN;
  return { availableWidth: Number.isFinite(availableWidth) ? availableWidth : 0, wordWidths, rootFontSize };
}

export const browserWordMeasure: WordMeasurePort = {
  watchWords: (container, labels, onChange) => {
    const document = container.ownerDocument;
    const view = document.defaultView;
    let stopped = false;
    let frame = 0;
    const schedule = () => {
      if (stopped || frame || !view) return;
      frame = view.requestAnimationFrame(() => {
        frame = 0;
        onChange(measureWords(container, labels));
      });
    };
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : undefined;
    resize?.observe(container);
    // Word widths change when the label font finishes loading; `fonts` is missing outside browsers.
    void document.fonts?.ready.then(schedule);
    onChange(measureWords(container, labels));
    return () => {
      stopped = true;
      resize?.disconnect();
      if (frame) view?.cancelAnimationFrame(frame);
    };
  },
};

/** React Aria adds its first announcement on a page after 100ms; the second sweep waits past that. */
const firstAnnouncementDelay = 150;

export const browserAnnouncements: AnnouncementPort = {
  forget: (control) => {
    const ids = new Set([control, ...control.querySelectorAll('[id]')].map((node) => node.id).filter(Boolean));
    if (ids.size === 0) return;
    const doc = control.ownerDocument;
    const sweep = () => {
      for (const node of doc.querySelectorAll('[data-live-announcer] [aria-labelledby]')) {
        if (node.getAttribute('aria-labelledby')!.split(/\s+/).some((id) => ids.has(id))) node.remove();
      }
    };
    sweep();
    setTimeout(sweep, firstAnnouncementDelay);
  },
};

export const browserTextSelection: TextSelectionPort = {
  read: (control) => ({ start: control.selectionStart ?? 0, end: control.selectionEnd ?? 0 }),
  select: (control, { start, end }) => {
    const length = control.value.length;
    const from = Math.min(Math.max(start, 0), length);
    control.setSelectionRange(from, Math.min(Math.max(end, from), length));
  },
};

export const browserScrollWithin: ScrollWithinPort = {
  alignBelow: (scroller, target, cover) => {
    const by = target.getBoundingClientRect().top - cover.getBoundingClientRect().bottom;
    scroller.scrollTop += by;
  },
};
