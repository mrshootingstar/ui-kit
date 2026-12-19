/**
 * `ui-kit/icons`: SVG path data for the small set of Material Symbols that sit beside kit components,
 * with a typed lookup. Copied unmodified from @material-symbols/svg-400 0.47.1 (Outlined, weight 400;
 * Google Material Symbols, Apache-2.0; see LICENSES.md and NOTICE). `place` is the Material Symbols
 * `location_on` glyph, `globe` the `public` glyph, and `expand_more` and `expand_less` the `keyboard_arrow_down` and
 * `keyboard_arrow_up` glyphs (Material Symbols' own names for the expand chevrons). Add a glyph only when a consumer
 * needs it, to `IconName` and `paths` both.
 *
 *   <Icon label="Verified" glyph={<svg viewBox={iconViewBox}><path d={iconPath('verified')} /></svg>} />
 */
export type IconName = 'add' | 'arrow_back' | 'arrow_downward' | 'arrow_forward' | 'bar_chart' | 'block' | 'call_split' | 'check' | 'chevron_left' | 'chevron_right' | 'circle' | 'close' | 'cloud_off' | 'delete' | 'download' | 'drag_indicator' | 'edit_note' | 'error' | 'event_available' | 'event_busy' | 'expand_less' | 'expand_more' | 'format_bold' | 'format_h1' | 'format_list_bulleted' | 'format_underlined' | 'globe' | 'help' | 'info' | 'link' | 'lock' | 'mail' | 'menu_book' | 'monitoring' | 'more_vert' | 'notifications' | 'pause' | 'person' | 'place' | 'play_arrow' | 'refresh' | 'remove' | 'repeat' | 'schedule' | 'search' | 'sms' | 'star' | 'sync' | 'sync_problem' | 'table_chart' | 'today' | 'trending_down' | 'trending_up' | 'undo' | 'verified' | 'videocam' | 'warning' | 'zoom_in' | 'zoom_out';
/** Every shipped glyph name, in alphabetical order. */
export declare const iconNames: IconName[];
/** The view box every path is drawn in (Material Symbols' 960-unit grid). */
export declare const iconViewBox = "0 -960 960 960";
/** The SVG path data of one glyph, for `<path d={…}>` inside an `<svg viewBox={iconViewBox}>`. */
export declare const iconPath: (name: IconName) => string;
