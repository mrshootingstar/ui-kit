# Changelog

All notable changes to this kit. Versions follow semantic versioning.

## 10.20.0

- **Readable buttons and links on filled surfaces** (#231, fix): text and outlined buttons, links (the current one too) and standard and outlined icon buttons now take the surface's own ink on a chosen SelectableList row, a current List or ExpandableList row, a `selected`, `secondary` or `tertiary` Card and a toned PageSection. They kept the primary colour before and fell to between 1.03:1 and 3.66:1; labels now reach 4.5:1 and icons 3:1 in every mode and contrast level. On a plain surface inside a fill, such as a filled Card in a toned section, they keep their usual colours. If you set `--kit-comp-button-text-label` or its siblings on one of these surfaces yourself, set them on the content inside it instead.
- **Visible focus on filled surfaces** (#231, fix): on the same surfaces the keyboard focus ring takes the surface's ink too, so it reaches 3:1 (it fell to 1.03:1). The ring of a whole card or field is drawn outside it, so it takes the colour that reads on what is behind. On a fill, a Disclosure's trigger and an icon button inside a field draw their ring inside their edge. The same advice holds for `--kit-sys-focus-color`: set it on the content.

## 10.19.0

A phone frame and four motion effects (#229), and a spacing fix for open panels (#230, consumer-d). The effects are off until you turn them on and hold still under reduced motion; the fix changes how open panels look.

- **PhoneFrame:** `<PhoneFrame device="iphone" | "android">` draws a phone around its children. The screen is laid out at the phone's real size (iPhone 17, 402 by 874; Pixel 10, 412 by 924) and scaled as one piece to the frame's width. `--kit-comp-phone-frame-safe-top` and `--kit-comp-phone-frame-safe-bottom` hold the room to keep clear of the camera and the home bar; the frame adds no padding itself. Put `inert` on a live screen that is only a picture. Tokens `--kit-comp-phone-frame-case`, `-edge`, `-edge-width`, `-screen`, `-content` and `-home-bar`.
- **LinearProgress indeterminateStyle:** `'sweep'` (the default, unchanged) or `'flow'`, the theme's three brand colours flowing along the whole track, for an answer being written or a search. Tokens `--kit-comp-linear-progress-flow-start`, `-flow-middle`, `-flow-end` and `-flow-period`; hook `[data-indeterminate-style]`.
- **Checkbox drawn mark:** `--kit-comp-checkbox-mark-draw-duration` (default `0ms`) draws the check mark along its stroke when a person checks the box, never on load or when the app changes the value first. Hook `[data-drawn]` on the box.
- **Switch slide:** `--kit-comp-switch-toggle-duration` (default `0ms`) slides the handle across; `--kit-comp-switch-toggle-easing` overshoots a little by default.
- **Field line growth:** `--kit-comp-text-field-indicator-grow-duration` (default `0ms`) grows the focus line from the centre in every field with the filled look.

To turn on all three, set each duration to `var(--kit-sys-motion-duration-medium)` in your theme.

- **Open panels get their padding** (#230, consumer-d, fix): the space of an open panel in Disclosure, ExpandableList and SelectableList was never applied, because the styles read `[data-expanded]` on the panel and only the element around it carries it. An open ExpandableList or SelectableList row now has `--kit-comp-expandable-list-panel-padding-block` or `--kit-comp-selectable-list-panel-padding-block` (16px) under its content, and an open Disclosure has `--kit-comp-disclosure-padding-inline` (16px) at its sides and `--kit-comp-disclosure-padding-block` (12px) under it. If you padded the content yourself, remove that padding or set the token to `0px`, or the space doubles. The docs no longer list `[data-expanded]` on the panel.

## 10.18.0

A weight token for the text people type, `aria-current` on PressTarget, and an IconButton count badge that never covers the next control, from consumer-h (#225 to #227). There is no 10.17.1; its fix is here.

- **Field input weight token** (#226, consumer-h): `--kit-comp-text-field-input-weight` (default `--kit-sys-typescale-body-large-weight`, so fields look the same) sets the weight of the text, placeholder and prefix in TextField and TextArea, beside the input font, size, line-height and tracking tokens. A TextArea with `autoGrow` measures its lines at that weight, so heavier text is never cut off. Set it on the field, as with the other tokens.
- **PressTarget aria-current** (#227, consumer-h): `aria-current` on `PressTarget`, with the same values as `Button`'s, is written on the `button`: for a rail of tiles where one shows its item in a preview. The kit draws nothing for it, so mark the shown tile in your own paint too. New story `CurrentTile`.

- **IconButton badge keeps its room** (#225, consumer-h): when a count badge reaches past its button, as "50+" does at 200% text, the button now takes a margin on its end side as wide as that overhang, so the badge never covers the control beside it. The button, its icon and the badge keep their size and place. A one- or two-character badge at default text needs no margin, so nothing moves; a three-character one ("99+") moves the next control by a few pixels.

## 10.17.0

A caller-written figure for DateTimePicker's display variant, a Badge and a Callout action that stay inside narrow containers at large text, and month entries and weekday names at more calendar widths, from consumer-h (#221 to #224).

- **DateTimePicker formatDisplay** (#222, consumer-h): `formatDisplay?: (value: string) => string` on `DateTimePicker` writes the display variant's figure from the moment (as in `value`), for a wording no locale gives, such as "Mon 21 Dec, 7:15 PM". It wins over `displayFormat`, the button's name follows it, and the placeholder still shows while empty. Left out, nothing changes.
- **Badge wraps instead of widening the page** (#223, consumer-h): a badge is never wider than its container; a longer label wraps and the badge grows taller, as at 200% text on a phone. It keeps one line while it fits, and in a flex row the other items give way first. Inside a wrapper that itself shrinks, give the wrapper `flex-shrink: 0` to keep the badge on one line. In an ExpandableList row the trailing column is now capped at 40% of the row, so its badge no longer spills out of its box. New story `LongLabel`.
- **Callout action stays inside a narrow callout** (#224, consumer-h): when the action has moved under the text and is wider than the text's column, as at 200% text on a phone, it starts further out, as far as the callout's padding edge under the icon, instead of passing the callout's edge. An action that fits stays flush with the text. The action sits in a new wrapper, `kit-callout__action-row`. New story `WideActionNarrow`.
- **EventCalendar month steps** (#221, consumer-h): the month lists its entries from a content box of 50rem (was 52.5rem), so a grid in 8 of 12 desktop columns shows them. Below that, weekday heads keep their short names ("Mon") down to 30rem instead of turning to single letters at the same step. Below 75rem an entry puts its time on one line and its title and status glyph on the next, where the title had been squeezed out of sight. All three steps follow the text size.

## 10.16.0

Each icon glyph as its own export, so a route pays only for the glyphs it draws, a leading picture on radio options, redo and question-mark icons, status glyphs on low callouts, wider gaps between strip days, a fix for hour grids that stretched the page, a 48px MediaGrid check target, a display format for DateTimePicker, an end-pointing open chevron for SelectableList, a FileDrop without its own button, a field label weight token, a waveform icon, status chip outline tokens, connected segments that hug their labels, Up and Down keys and partial meter squares for EventCalendar's week, and a Select that opens from anywhere in its field, from consumer-f, consumer-h and consumer-i (#203 to #220).

- **Named glyph exports** (#203, consumer-f): `ui-kit/icons` exports each glyph's path data as its own constant, `icon` plus its name in camel case (`iconMoreVert`, `iconFormatH1`, `iconZoomOut`; one for every `IconName`). Imported by name, a glyph brings no other glyph into the bundle; `iconPath(name)` still looks any glyph up by name, for names known only at run time, and still brings them all. `IconName`, `iconNames`, `iconViewBox` and `iconPath` are unchanged, and the lookup is built from the constants, so each path is written once.
- **RadioGroup.Item leading** (#204, consumer-f): `leading?: ReactNode` on `RadioGroup.Item`, something small between the ring and the label, such as a preview picture (class `kit-radio__leading`). It is hidden from assistive tech, so the label stays the option's name; give a picture an empty `alt`. The row's flex order mirrors it in right-to-left text, the whole row stays the target, and a disabled option dims it with `--kit-sys-state-disabled-content`. New story `WithLeading`.
- **Redo icon** (#205, consumer-i): `redo` in `IconName` and as `iconRedo`, Material Symbols' own `redo` glyph from the same pinned package as `undo`, so the two pair at the same size and weight without mirroring.
- **Question-mark icon** (#206, consumer-f): `question_mark` in `IconName` and as `iconQuestionMark`, Material Symbols' standalone mark with its solid dot and no circle (unlike `help`), at weight 400 like every kit glyph. Icons are not mirrored in right-to-left text.
- **EventCalendar hour labels** (#207, consumer-h, fix): with `grid="hours"`, the visually hidden half-hour labels in the time column had no positioned box inside the scroller, so they escaped it and stretched the page (a 1280px week grew to about 3,280px, mostly blank). The time column's cells and the scroller are now positioned, so each label stays in its row and the page is only as tall as the calendar. Consumers can drop a clipping wrapper. The hour-grid proof now checks the page height; it failed at 2,013px before the fix.
- **Low callouts show their status glyph** (#208, consumer-h): a `Callout` with `emphasis="low"` and no `icon` now shows the kit glyph for its status: `info` for neutral, `check` for success, `warning` (a triangle) for warning and `error` for error, in the status colour already set for its icon and hidden from assistive tech. An `icon` you pass still wins, and `icon={null}` shows none, as before. High callouts are unchanged.
- **EventCalendar strip gap** (#209, consumer-h): `--kit-comp-event-calendar-strip-gap` is now `--kit-sys-space-100` (8px) instead of a 1px hairline, so neighbouring day targets in the phone strip and in narrow month cells sit 8px apart. Gaps now win over the 48px cell width on small screens: seven strip cells keep 48px from a 384px-wide calendar up and are about 44px at 360, and narrow month cells at 200% text in a 390px window are about 40px, all well over the 24px target floor. Set the token to bring back a narrower gap. The strip and narrow-month proofs now check the 8px gap (it measured 1px before) and floors of 44px and 36px in place of 48px.
- **EventCalendar month cells** (fix, found while checking #209): narrow month cells (a phone, or large text) looked broken. Each day's button now fills its cell, so today's tertiary fill and the selection cover the whole cell instead of stopping partway down with an empty outlined box. The figures are centred and proportional, so "11" no longer reads as "1 1". Weekday heads show one letter (new spans `kit-event-calendar__weekday-short` and `kit-event-calendar__weekday-narrow`, and each head keeps the full weekday as its name). A day's glyphs keep their size and wrap instead of shrinking. In every month, days of the previous and next months have no cell of their own: just a quieter numeral, not a page-coloured hole. On today's and the selected day's fills, the attention glyph takes the fill's label colour; its triangle shape still marks it. The narrow-month proof checks that every button fills its cell (it was off by 104px when that was planted back) and that outside days have no fill.
- **MediaGrid check target** (#210, consumer-h, fix): with `selectionMode="multiple"`, each item's check box now has a 48x48px hit area (it was about 32px), reached by padding: the drawn box keeps `--kit-comp-media-grid-check-size` (24px) and its place 4px from the picture's corner, and only the area you can press grows into the picture. New token `--kit-comp-media-grid-check-target-size` (3rem), never below the 24px target floor; the status chip at the top end keeps clear of the larger target. Checks sit in separate items, so neighbouring targets never overlap, at phone widths too. A new proof checks the 48px target, the 24px box at its old place and that no two targets overlap, at 1000px and 360px; it measured 32px with the old padding.
- **DateTimePicker displayFormat** (#211, consumer-h): `displayFormat?: Intl.DateTimeFormatOptions` on `DateTimePicker` sets the parts and style of the display variant's figure (compact or not) in place of the default weekday, day, short month, hour and minute. The locale still orders the parts: with the existing `locale` prop (10.9.0, #196) or a `LocaleProvider`, `locale="en-GB"` reads "Sat 19 Dec, 7:00 am". `hourCycle` applies unless the options set `hourCycle` or `hour12`; a `timeZone` or `timeZoneName` in them is ignored, since the moment is a local time. The button's name follows the figure. Left out, the figure is unchanged. New story `DisplayFormat`.
- **SelectableList openIndicator** (#212, consumer-h): `openIndicator?: SelectableListOpenIndicator` on `SelectableList`, with the new type `SelectableListOpenIndicator` = `'down' | 'end'`. With `'end'`, each closed row's chevron points to the row's inline end (right, or left in right-to-left text), for rows that read as "more about this row", and turns to point down while the row is open; the list takes `[data-open-indicator="end"]`. It is the same drawn chevron turned, so its size, colour and motion are unchanged. Left out (`'down'`), the chevron points down and turns up when open, as before. New story `OpenIndicatorEnd`. A new proof checks the closed rows pointing right (left in right-to-left text) and the open row pointing down, before and after opening another row; it failed with the rule taken out, and its right-to-left case failed with only the mirrored rule taken out.
- **FileDrop without its own button** (#213, consumer-h): `FileDropActionPlacement` gains `'none'`: with `actionPlacement="none"` FileDrop renders no button, so the page places a `FileButton` inside `children` wherever its design wants it, such as first in an actions row after the text and media. Give that `FileButton` the same `accept`, `multiple`, `maxSize`, `onFiles` and `onReject` so picked files follow the same rules as dropped ones; `buttonLabel` (still required) and `buttonVariant` are unused. The region itself is unchanged: drops anywhere on it, gaps between the page's buttons included, pasting into its focused drop target, and the focus ring around it. `start` stays the default. New story `PagePlacedButton`. A new proof checks that the page's `FileButton` is the only picker button and leads its row 8px from the next button, that a file dragged over the gap between them marks the region as the drop target, and that keyboard focus on the drop target rings the region; it failed with a button rendered for `none`.
- **Field label weight token** (#214, consumer-h): `--kit-comp-text-field-label-weight` (default `--kit-sys-typescale-body-small-weight`, so labels look the same) sets the weight of TextField's and Select's label, the one label part that had no token. Fields stay filled; an outlined variant was declined, as the house rule keeps inputs on M3's filled field.
- **Waveform icon** (#216, consumer-h): `graphic_eq` in `IconName` and as `iconGraphicEq`, Material Symbols' own sound-wave glyph from the same pinned package and weight as the others, for audio files and tiles.
- **Status chip outline tokens** (#218, consumer-h): `--kit-comp-chip-status-outline` (default `transparent`, so chips look the same) and `--kit-comp-chip-status-outline-width` (default `--kit-comp-chip-outline-width`) draw an outline on every status chip, such as a row of tags on a light card; a `projected` chip keeps its dashed outline's own colour. New story `StatusOutline`.
- **ConnectedButtonGroup hugging segments** (#219, consumer-h): `ConnectedButtonGroupSegmentWidth` gains `'hug'`: each segment is as wide as its label, with the spare room left empty at the row's end instead of shared out, and a narrower row wraps whole segments. Group hook `[data-segment-width="hug"]`; horizontal only. New story `Hug`.
- **EventCalendar Up and Down in the week** (#217, consumer-h): `weekKeyAxis?: 'horizontal' | 'both'` on `EventCalendar`. With `'both'`, Up and Down also move to the previous and next day in the week, for a page that stacks the week's days as rows; past the week they call `onAnchorChange`, as Left and Right do. The default `'horizontal'` keeps today's keys; the month and the hour grid keep their own Up and Down.
- **EventCalendar partial meter squares** (#215, consumer-h): `meterCount?: (day, entries) => ({ filled, partial })` on `EventCalendar`, new type `EventMeterCount`: the filled squares come first, then the partial ones in a lighter fill with the meter's edge, such as four posts and one draft. It is asked for every week day, so a day whose drafts aren't in `entries` can still show them. Step hook `[data-partial]`, token `--kit-comp-event-calendar-meter-partial`; without `meterCount` the meter is unchanged. New stories `PartialMeter` and `PartialMeterStrip`.
- **Select opens from anywhere in its field** (#220, consumer-i): in the listbox form, a press on the label or the padding only moved focus; now the trigger's target covers the whole filled field, so it opens the list, as the native form does. Nothing moves or looks different.
- **Kit components draw their glyphs by name** (perf): TabLinks (its error badge and scroll chevrons), MediaGrid, EventCalendar, Agenda and DayMarks used `iconPath`, so any of them brought the whole glyph table even when the app never imported `ui-kit/icons`; they now import only the glyphs they draw. No change to what they render.

Measured for a first-load route of ten core components (Button, Checkbox, Switch, Dialog, List, ListItem, TextField, SnackbarHost, useSnackbar, TabLinks), react-aria-components included and react left out, minified with esbuild and gzipped: 46,723 B with v10.15.0 and `iconPath`; 40,254 B with three glyphs imported by name; 46,972 B with `iconPath` still in use (the table now names its constants). v10.8.0 was 45,112 B.

Unit tests check that every `IconName` has a constant of the same path and that no other constant is exported. A bundle test imports four core components, three glyphs by name and `iconViewBox`, bundles them with Vite and with esbuild, and checks that no other glyph's path is in the output; it fails when the entry imports `iconPath`, when TabLinks draws a glyph through `iconPath`, and (with esbuild) when the module-level `Object.keys` that lists `iconNames` loses its pure mark.

## 10.15.0

A fix for late SelectableList panels, link items in Menu and a close callback on SnackbarHost, from consumer-h and consumer-f (#200, #201, #202).

- **SelectableList late panels** (#200, consumer-h, fix): a `SelectableList.Panel` that mounts after its row is rendered (one shown only while the row is chosen) in a row that is closed now gets `hidden="until-found"` like any closed panel, so it is out of sight and takes no room; React Aria set it only when the open state changed. Opening the row shows it as before, and find-in-page still reaches it and opens the row. The row stays the same element, so the checkbox keeps focus as the panel comes and goes. Consumers can drop a `[aria-hidden="true"] { display: none }` workaround. New story `SettingsWhileChosenClosed` (`expandedKeys` empty at first).
- **Menu link items** (#201, consumer-h): `href?: string`, `target?: string`, `rel?: string` and `newTabLabel?: string` on `Menu.Item`. With `href` the item is a real link (`<a role="menuitem">`, React Aria's own link item): Enter or a press follows it, through an app-wide React Aria `RouterProvider` if there is one, and the menu's `onAction` still runs. With `target="_blank"` it takes `rel="noopener noreferrer"` (a `rel` you set wins), shows Link's open-in-new arrow at the item's end (class `kit-menu__new-tab`, the menu's icon size and supporting colour) and ends its name with `newTabLabel` (default "opens in a new tab"), visually hidden, as Link does with `isExternal`. New story `LinkItems`.
- **SnackbarHost onClose** (#202, consumer-f): `onClose?: (id: string | undefined, reason: SnackbarCloseReason) => void` on `SnackbarHost`, called once when a shown snackbar goes away, with the new optional `id?: string` of its `SnackbarMessage`. New type `SnackbarCloseReason` = `'close' | 'action' | 'timeout' | 'replace' | 'app'`: its Close button or Escape, its action (reported before the action's own `onPress` runs), its time running out, a newer message taking its place (including one shown again to relabel it), or `useSnackbar().close()`. The union is complete now, since a callback's reasons can't grow in a minor.
- **Snackbar action order** (fix): pressing a snackbar's action now closes it first and then runs the action's `onPress`, so a message the action shows (such as "Restored" after Undo) stays on screen for its own time; before, it was closed along with the pressed one. Focus still goes back to where it came from, and the new message is announced in the same status region.

Unit tests cover a late panel hidden until-found in a closed row, shown when opened, hidden again when closed and opening its row on find-in-page, with the checkbox keeping focus; link items as `<a>` with role menuitem, `rel` added for a new tab or kept when set, the arrow and the hidden hint, plain items staying non-links, and Enter following a link through a `RouterProvider` with `onAction` still called; each close reason reported once with the message id, and an action that shows a new message keeping that message until its own time runs out, the old one reported only as `action`. Proofs check a row chosen by keyboard while not in `expandedKeys` whose panel is hidden until-found, 0px high and leaves the row's height unchanged, with axe, then visible once opened; and a menu link item that is a real `<a>` with role menuitem, `href`, `target` and `rel`, a drawn arrow at its end, an unseen hint in its name, axe, Enter opening a new tab on the outside link and following the in-app one. The Overview snapshots are unchanged.

Every new proof fails with its fix taken out.

## 10.14.0

Rows that can't be chosen and rows with nothing to open in SelectableList, from consumer-h (#199).

- **SelectableList disabled rows** (#199, consumer-h): `isDisabled?: boolean` on `SelectableList` turns off every row's checkbox (such as while the choice is being sent), and on `SelectableList.Item` its own checkbox (such as a closed account); the list's `true` wins over an Item's `false`. The checkbox is a disabled native input, so it takes no press or key and is announced disabled; it takes the kit's dashed disabled edge, unfilled, drawn in an opaque colour so it keeps 3:1 against the row (a chosen one keeps its mark, edge and mark in the chosen row's ink). The open control and the summary's and panel's own buttons keep working. Hook `[data-disabled]` on the item; new token `--kit-comp-selectable-list-disabled-box` (`on-surface-variant`).
- **SelectableList rows without a panel** (#199, consumer-h): an Item with no direct `SelectableList.Panel` child renders no open control (no button, no chevron, nothing in the accessibility tree), and its summary takes the rest of the row. `isExpandable?: boolean` on the Item overrides that, for a panel inside a fragment or your own component. A row that doesn't open never paints or reports open (no `[data-expanded]`) even while its `id` stays in `expandedKeys`, as when a row's panel goes away while it is open, and a Panel in it renders nothing; the row stays the same element as its panel comes and goes, so its checkbox keeps focus. Hook `[data-expandable]` on an item that opens.

New stories `Disabled`, `WholeListDisabled`, `WithoutPanel` and `SettingsWhileChosen`. Unit tests cover a disabled row that pointer and keyboard can't choose while its open control and buttons work, a disabled list over an Item's `false`, a row without a panel (no open control, Tab order), `isExpandable` both ways, a row whose panel goes away while open showing closed until it gains a panel again, and Space keeping the same checkbox focused as its row gains and loses its panel; proofs check the dashed edge and a chosen box's mark at 3:1 against the row in light and dark at standard and medium contrast, a press and Space that choose nothing on a disabled checkbox while its row opens, and a row without a panel that has no open control in the accessibility tree, whose summary spans to the row's end, and that paints closed with its `id` in `expandedKeys`, each with axe, and Space on a row whose settings show only while chosen keeping focus on the same checkbox as the row opens and closes. The Overview snapshots are unchanged.

Every new proof fails with its fix taken out.

## 10.13.0

Rows that are both chosen and opened in place, a content-inset token for cards and list rows, and the type and spacing tables, from consumer-h and consumer-a (#187, #185, #184).

- **SelectableList** (#187, consumer-h): a new list whose rows are chosen by their own checkbox and open in place to show more, several at once with `allowsMultipleExpanded`. Parts `SelectableList.Item` (`id`, `textValue`), `SelectableList.Summary` and `SelectableList.Panel`; props `label`, `selectionMode` (`'multiple'`, the only mode), `selectedKeys`, `defaultSelectedKeys`, `onSelectionChange(keys)`, `expandedKeys`, `defaultExpandedKeys`, `onExpandedChange(keys)` and `allowsMultipleExpanded`, all plain `string` ids; the list is named by `label`, as `List` and `ExpandableList` are, not `aria-label`. It is built from a React Aria `Checkbox` per row and a `DisclosureGroup` of `Disclosure`s, not a `GridList`, whose rows take arrow keys and typeahead for themselves and fight the fields a panel holds. The checkbox (a 48px target, its box on the list's content inset) and the open control (which covers the rest of the row under the summary and ends in a chevron) are separate targets, both named by `textValue`; the summary's own buttons sit above the open control and the panel's after it, never nested in another control. A chosen row takes the chosen fill and its checkbox's mark; an open row the low container tier. Hooks `[data-selected]` on the item and `[data-expanded]` on the disclosure and panel. New exports `SelectableList`, `SelectableListProps`, `SelectableListItemProps`, `SelectableListSummaryProps`, `SelectableListPanelProps` and `SelectableListSelectionMode`; new tokens `--kit-comp-selectable-list-{selected-container,selected-label,expanded-container,chevron,panel-padding-block}`. Stories `Destinations`, `Closed`, `OneOpenAtATime` and `ControlledRows`, and an Overview entry. Unit tests cover choosing and opening independently by pointer and keyboard, several rows open, controlled and uncontrolled state, no control nested in another, and the names; proofs check 48px targets side by side, a summary or panel button that is inside neither and takes its own press, axe with rows open, 200% text on a phone, and 3:1 for the chosen box, its mark and the unchosen box edge in light and dark at standard contrast.
- **Content inset** (#185, consumer-a): new tokens `--kit-comp-card-content-inset` (`calc(var(--kit-comp-card-outline-width) + var(--kit-comp-card-padding) + var(--kit-sys-density-scale) * var(--kit-sys-density-step))`, 17px at the default density) and `--kit-comp-list-item-content-inset` (`var(--kit-comp-list-padding-inline)`, 16px), the one offset of the content from the item's start edge. Each `Card` and each list row (`ListItem`, `ExpandableListItem`, `SelectableList.Item`) computes its inset on its own element from the padding tokens it sees, and its start padding reads it, so nothing moves and a padding set on any page subtree still moves the start padding. Read the inset on the element; change it by setting `--kit-comp-card-padding` or `--kit-comp-list-padding-inline`. An included card's thicker edge keeps its content 1px further in. A dimension token may now be a `calc()` of aliases and lengths, in the kit's token files and in presets for `ui-kit-theme`. Proofs check that the text starts exactly at the start edge plus the inset read on the element, at each density for the card, and that a card and a list row under a wrapper that sets the padding tokens take that start padding and report it as their inset.
- **Type and spacing docs** (#184, consumer-a): the README's Theming section gains a table of the fifteen type roles (size, leading, weight, face and the `--kit-sys-typescale-<role>-*` tokens), a note on emphasized variants (the kit has no separate tokens; take the next weight up), a table of the space tokens in rem and px with which one to use for label to object (`--kit-sys-space-050`, 4px), between rows (`-200`, 16px) and between sections (`-300`, 24px), and the content insets. A unit test keeps the tables equal to the token files.

Every new proof fails with its fix taken out.

## 10.12.0

Twelve-column grids, subgrid, a viewport reading modal and square fields, from consumer-a and consumer-i (#181, #182, #190, #191).

- **Grid columns** (#181, consumer-a): `columns?: GridColumns` on `Grid` (new types `GridColumns` = `'12' | GridClassColumns`, `GridClassColumns` = `{ compact?: 12; medium?: GridColumnCount; expanded?: GridColumnCount }`, `GridColumnCount` = `12 | 16`) opts in to at least 12 columns at every window class: `'12'` for 12 everywhere, or 16 on medium and expanded windows; never fewer than 12. Left out, the 4/8/12 grid is unchanged. Such a grid draws its own margins and per-class gutters, so its classes are Material's window widths (medium from 37.5rem, expanded from 52.5rem, measured in rem as before). New tokens `--kit-comp-grid-gutter-{compact,medium,expanded}` (8, 16 and 24px) and `--kit-comp-grid-margin-{compact,medium,expanded}` (16, 24 and 24px), so 12 columns of about 17px fit 320px. `span`, `spanMedium` and `spanCompact` count the grid's columns there (twelfths on a 12-column grid) and each defaults to the full width. `spans?: GridItemSpans` on `Grid.Item` (new type, `{ compact?: GridSpan; medium?: GridSpan; expanded?: GridSpan }`) takes 1–12 at every class and wins over them; on a default grid a value past the class's columns takes the full width. (`GridMediumSpan` and `GridCompactSpan` can't grow in a minor: the gate grows string unions only, so the wider spans are a new prop.) Narrower than 20rem (a phone at 200% text) and under comfort, items stack in DOM order instead of the grid dropping below 12 columns. Hook `[data-columns]` on the grid and its items. The Grid docs list the minimum viewport per column count. New stories `TwelveColumns`, `SixteenColumns` and `TwelveColumnsComfort`; unit tests cover the counts, the default spans, `spans` and the clamp; proofs measure 12 equal columns with the token margins and gutters at 320, 600 and 1280px, a 4/12 label and an 8/12 body on the column lines, 16 columns at 1280px, 12 columns at 200% text in a wide window, and stacking in DOM order at 200% text on a phone and under comfort.
- **Subgrid** (#182, consumer-a): `subgrid?: boolean` on `Grid.Item` and `PageSection` lays the children on the parent grid's own column lines (`grid-template-columns: subgrid`), the column gap inherited; in a list grid the item's content box carries it on. A subgrid `PageSection` spans its grid, its header on the first column line and its body's `Grid.Item`s on the page grid's lines. Under comfort they stack in DOM order. Hook `[data-subgrid]`; new token `--kit-comp-page-section-subgrid-row-gap`. Needs Safari 16 or Chrome 117. New `Subgrid` stories on Grid and PageSection; proofs check that the inner edges equal the parent column lines at 320, 600 and 1280px, the section's title and items on the same lines, and stacking under comfort.
- **Sheet viewport** (#190, consumer-a): `size="viewport"` (a new `SheetSize` member) is a reading modal: on a window at least 600px wide it covers the window less `--kit-comp-sheet-viewport-margin` (new, 24px) on every side with every corner rounded, and fades in with the scrim; a narrower window gets the whole window, as `full`. Its body is a tab stop, so the keyboard can scroll a picture with nothing focusable in it. `headerActions?: ReactNode` puts actions in the header row between the title and `closeAction` (class `kit-sheet__header-actions`), such as zoom out, zoom in and fit width; on a narrow row they wrap under the title. Escape, scrim press and focus return are unchanged. `data-size="viewport"` on `kit-sheet`. It is a `Sheet` size rather than a `Dialog` one, since the sheet already has a header with a close action and a scrolling body. New stories `Viewport` and `ViewportWithTrigger`; proofs check the box and corners at 1280px, header actions in the title row, the body scrolling by pointer and keyboard, axe, Escape and scrim press with focus returning to the trigger and a field's text kept, and the whole window at 200% text on a phone.
- **Icons** (#190, consumer-a): `remove`, `zoom_in` and `zoom_out` in `ui-kit/icons`, from the same Material Symbols package.
- **Square fields** (#191, consumer-i): a new system token `--kit-sys-shape-field`, the corner of every filled field, defaults to `var(--kit-sys-shape-corner)`. `--kit-comp-text-field-shape`, `--kit-comp-search-field-shape` and `--kit-comp-select-menu-shape` now alias it (they were `var(--kit-sys-shape-corner)`, so nothing changes by default); together they draw `TextField`, `TextArea`, `SearchField`, the `Select` and `ComboBox` triggers and menus, and the date and time fields. Set it to `var(--kit-sys-shape-bar)` for square fields; buttons, chips and cards keep the house corner. `kit/house-shape` allows only the corner or the bar on it, and it only on those three field tokens (new export `fieldShapes`). The README's Shape section shows how to set it. New proof story `Square fields`; a proof checks 0 radius on every field and the select menu, the focus ring and the rest, focus and error indicators at 3:1 in light and dark, axe, and 4px on buttons and chips.

Every new proof fails with its fix taken out.

## 10.11.0

An hour grid for the event calendar, from consumer-h (#192).

- **EventCalendar hour grid** (#192, consumer-h): `grid?: 'days' | 'hours'` (`days` by default) draws the week as an hour grid: a time column, a sticky head per day, an all-day row, then one row per slot. `hourSpan?: 'week' | 'day'` shows the whole week or the one day `anchor` names. `startHour?` and `endHour?` (0 and 24) set the hours and `slotMinutes?` (30) the slot. `scrollToHour?` scrolls the grid's own scroller to that hour on mount and never moves the page. The grid is at most `--kit-comp-event-calendar-hours-max-height` tall and scrolls inside itself.
  - **Times:** `start?: string` on `EventEntry`, a local ISO date-time without an offset (such as `2026-12-09T09:30`), puts an entry in the slot that holds it; entries before or after the hours shown sit in the first or last slot. Entries without a `start` sit in the all-day row, headed `allDayLabel?`. Entries in one slot sit side by side in time order, wrapping only below `--kit-comp-event-calendar-slot-entry-min-width`, and never overlap. Slot times are wall-clock times, so a daylight-saving day keeps every slot.
  - **Now:** `nowMinutes?` draws a line across today at the current time (`--kit-comp-event-calendar-now`, `-now-width`); `nowLabel?` names it for a screen reader. The app passes the time, as on `Agenda`.
  - **Slots:** `onSlot?: (dateTime) => void` makes each slot a target of at least 24 by 24, named by its weekday and time plus `emptySlotLabel?` when it is empty ("Tuesday 9:30 AM, empty"). A click, Enter or Space calls it with the slot's local date-time (`2026-12-08T09:30:00`). The arrow keys move one tab stop between the day heads and the slots, up and down by slot; past the week they call `onAnchorChange`.
  - **Moving:** `onMoveEntry?: (id, toDateTime) => void` lets each timed entry that `canMove?` allows be dragged to another slot with React Aria's `useDrag` and `useDrop`. Each also gets a Move button, a drag handle named by `moveLabel?`. Press it, choose a slot with the arrow keys (`moveHint?` is read with each), and press Enter or Space to drop it there; Escape cancels and returns focus to the Move button. Dropping where it was reports nothing. The slot it would land in wears a dashed outline (`--kit-comp-event-calendar-drop-target`, `[data-drop-target]`), and the moving entry too (`[data-moving]`).
  - **Phone and large text:** where the week's columns would fall back to the strip (`weekLayout`, `auto` by default), the hour grid does too. The one-day grid never falls back.
  - **Hooks and classes:** root `[data-layout="hours"]`; column head `[data-today]`, `[data-selected]`; slot `[data-today]`, `[data-hour]`, `[data-drop-target]`; entry `[data-moving]`. Classes `kit-event-calendar__hour-row`, `__corner`, `__column-head`, `__time`, `__all-day`, `__slot`, `__slot-target`, `__slot-entries`, `__move`, `__move-glyph` and `__now`. New tokens `--kit-comp-event-calendar-{hours-max-height,slot-min-height,slot-gap,slot-entry-min-width,now,now-width,drop-target}`.
  - New stories `WeekHours`, `DayHours`, `OverlappingEntries`, `DragToMove`, `KeyboardMove` and `HoursPhoneFallback`. Unit tests cover the time math (slots, placement, date-times across daylight-saving days, the now line, keyboard moves and the move state) and the interactions. Proofs check named 24 by 24 slots, axe, entries side by side, the now line, a keyboard move and its cancel, a pointer drag, and the fallback on a phone and at 200% text.
- **Icons** (#192, consumer-h): `drag_indicator` in `ui-kit/icons`, from the same Material Symbols package.
- A new scroll-within port, with a browser adapter, scrolls the hour grid's own scroller and never the page.

Every new proof fails with its fix taken out.

## 10.10.0

Controlled selection for a formatting row above a plain-text field, from consumer-h (#193).

- **TextArea controlled selection** (#193, consumer-h): `selection?: TextAreaSelection` (new type, `{ start: number; end: number }`, UTF-16 offsets; a caret when equal) is selected in the text area on mount and whenever it changes, and the field keeps it while focus is elsewhere. `onSelectionChange?` reports the reader's selection while the field has focus: selecting, caret moves by keyboard or pointer, and typing. Only a changed `selection` is applied, so a value update whose report arrives a render later never pulls the caret back; set `value` and `selection` together when an edit moves it. `focusOnSelect?` moves focus back to the field on each later change, so a toolbar press returns the reader to the text with the new selection. `ref` still points at the root element. New `FormattingToolbar` story: a kit `Toolbar` of `IconButton`s wraps the selection in light markup (`**b**`, `++u++`, `# `, `- `, a link), keeps the same text selected, and derives each pressed state from the selection. Unit tests cover both directions, typing with a controlled caret, and focus return; a proof presses Bold by pointer and by keyboard and runs axe.
- **IconButton toggle** (#193, consumer-h): `isSelected?: boolean` on `IconButton` (actions only; with `href` it is a type error) makes it a toggle, written as `aria-pressed` and `[data-selected]`. A pressed toggle sits on the selected container with an edge drawn inside it, so pressed differs from unpressed by more than colour; a pressed disabled toggle keeps the edge in the disabled ink. Left out, nothing changes and a plain `aria-pressed` still passes through. (`TooltiplessIconButton`'s props type can't grow in a minor, so it does not take it.) New tokens `--kit-comp-icon-button-selected-{container,icon,edge,edge-width}`; new `Toggle` story.
- **Icons** (#193, consumer-h): `format_bold`, `format_underlined`, `format_h1`, `format_list_bulleted` and `link` in `ui-kit/icons`, from the same Material Symbols package.
- The platform lint now keeps reading and setting a text selection (`selectionStart`, `selectionEnd`, `setSelectionRange`) inside the browser adapters, behind a new text-selection port.

Every new proof fails with its fix taken out.

## 10.9.0

Fixes and additions from consumer-h, consumer-a, consumer-c and consumer-i (#179, #183, #186, #188, #189, #194, #195, #196, #197, #198).

- **Dialog** (#194, consumer-h): `description?` is the dialog's message, drawn under the title (`kit-dialog__description`) and tied to the dialog with `aria-describedby`, so a screen reader reads it when an `alertdialog` opens. Without it there is no `aria-describedby`. A unit test and a proof check the accessible description in the browser.
- **Button pending announcement** (#189, consumer-h): React Aria announces a pending button by pointing at its id. A `Button` (and an `IconButton` or `ChoiceTileGroup` tile) that the view removes now drops that announcement as it leaves, and again after React Aria's 100ms first-announcement delay, so no unnamed `role="img"` is left in the live announcer. New stories `PendingThenGone` and `PendingThenGoneQuickly`; a proof presses each, lets the view replace it, and finds no unnamed node and no axe `role-img-alt`.
- **DateTimePicker segments** (#188, consumer-h): every editable date and time segment (hour, minute, AM/PM, month, day, year) is at least 24 by 24px, the figure centred in it; literals such as ":" are unchanged. New token `--kit-comp-calendar-segment-target` (the target floor by default), and the hook `[data-type]` on segments. A proof measures every segment of the field at 390px, at 100% and 200% text, and runs axe `target-size`.
- **IconButton badge** (#195, consumer-h): `badge?: number` on `IconButton` (not `TooltiplessIconButton`, whose props type can't grow in a minor) draws a count on the icon's top-end corner (Material 3's large badge), none for 0; `badgeMax?` (99 by default) caps it as "99+". It's `aria-hidden`, so the count goes in `label` too. Its bottom-start corner is pinned 12px back and 14px down over the icon, so larger text grows it away from the glyph. Class `kit-icon-button__badge`; tokens `--kit-comp-icon-button-badge-{container,label,height,padding-inline,shape,overlap-inline,overlap-block}` and `-badge-label-{font,size,weight,line-height,tracking}`. A proof checks the place, the figures inside the badge, `aria-hidden` and 4.5:1 at 100% and 200% text.
- **Icons** (#195, #197, consumer-h and consumer-i): `notifications` and `more_vert` in `ui-kit/icons`, from the same Material Symbols package.
- **Date and time locale** (#196, consumer-h): `locale?` (a BCP 47 tag such as `fr-FR`) on `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `DateTimePicker` and `MonthGrid`, and a new `LocaleProvider` (`locale`, `children`) that sets it for every kit date, time and calendar component inside it, `Calendar` and `RangeCalendar` included, from the main entry. It sets the month and day names, first day of the week, date order and 12- or 24-hour time; left out, the page's locale holds; a field's own `locale` wins, and a change re-renders. (`Calendar` and `RangeCalendar` take no prop of their own: their props type can't grow in a minor.) Unit tests switch fields between `en-US`, `fr-FR` and `de-DE`, by prop and by provider. The `Locale` story shows both.
- **Disclosure** (#179, consumer-c): `id` is now rendered on the root element, server-side too, as a stable anchor; it is still the key in a disclosure group. A unit test renders it with `renderToStaticMarkup`.
- **PageSection** (#183, consumer-a): two plain sections were two gaps apart (24px margin plus 24px padding). They are now one gap apart (`--kit-comp-page-section-spacing`, 24px), half above the rule and half below. A toned band keeps the whole gap to its neighbours, as before. A proof measures the gap.
- **Agenda** (#186, consumer-h): `initialScroll?: 'auto' | 'day' | 'none'` (new type `AgendaInitialScroll`). With `auto`, the default, the first entries scroll `initialDay` to the top only while the agenda's scroller is still at its start. So a position a router restored on Back, or one the reader scrolled to while the entries loaded, is kept. `day` always scrolls, as before; `none` never does. New `RestoredScroll` story; a proof scrolls the page before the entries arrive and finds the position kept, and a fresh visit still opens at today.
- **ConnectedButtonGroup** (#198, consumer-i): an equal group with `showLabel`, in a row with `align-items: end` beside a taller sibling, no longer stretches its segments to 248px. Since 10.5.1 the group inside its labelled field took a flex basis for its columns, and in the field's column that basis became its height. Now the ask for all its columns is a least inline size (`min(100%, …)`), never a flex basis. Its block size stays its content's in either direction, and the group inside its field leaves the ask to the field. New `EqualBesideTallerSibling` story; a proof checks segment heights in the row and in two column flexboxes at 100% and 200% text, and the 10.5.1 proofs still pass.

Every new proof fails with its fix taken out.

## 10.8.0

Tokens so a theme can make three surfaces stand off the page (WCAG 2.2 SC 1.4.11) (#180, consumer-h). The defaults are invisible, so no existing theme changes; a theme opts in by aliasing them.

- `Card`: `--kit-comp-card-empty-container`, the empty (not chosen) card's fill, transparent by default. Alias it to a surface-container tier to lift the slot off the page; its dashed edge stays.
- `SearchField`: an active-indicator line along the bottom edge, as on a filled text field:
  - `--kit-comp-search-field-indicator` (on-surface-variant) and `-indicator-width` (0px by default; set it, such as to 1px, for a 3:1 boundary that doesn't depend on the fill);
  - `-indicator-focus` (primary) and `-indicator-width-focus` (0px by default; set it thicker, such as to 2px) while focused.
- `FileDrop`: `--kit-comp-file-drop-container` (transparent by default) and `--kit-comp-file-drop-padding` (0 by default), so a filled region keeps its content off the edge.

Unlike the issue's proposal, the drop region's default fill is transparent, not surface-container-high, so other themes don't change.

A proof checks, in light and dark, that the defaults leave all three unchanged. With a theme that opts in, it checks that the card and drop region fill above the page and that the search field's line meets 3:1, at 1px and at 2px on focus.

## 10.7.0

- Fix: a `LineChart` end label no longer meets its own line on a zig-zag series (#178, consumer-h).
  - **Before:** the side came from the last segment only, and only the gridlines were avoided.
  - **Now:** the chart measures the label as a share of the plot (a new `SharePort`, with a browser adapter). The layout checks the line's whole height range under the label's width, keeping clear of the painted stroke, its end dot and every gridline. It takes the side that moves the label least.
  - **Room:** when the label would move more than its own height, the value axis grows a step at a time at both ends, and the step that moves it least wins.
  - **New exports:** `layoutChartFor(kind, series, label?)` and `EndLabelBox`. `layoutChart` and `placeEndLabel` keep their signatures.
  - **Proof:** the `LineEndings` story adds the issue's zig-zag repro, its mirror and a sawtooth. The proof now counts the stroke width, at 400px and 1000px, at 100% and 200% text. Ignoring the line under the label fails it.

## 10.6.0

Chart fixes from consumer-h's release review (#177). It's a minor only because the chart layout gains `placeEndLabel` and its `EndLabel` type:

- **No cut words:** a `compact` chart's readout no longer ends in an ellipsis. It wraps, keeping one line in a wide chart and all its lines in a very narrow one (under 20rem, as at 200% text in a ~400px pane), so it never runs into the caption or legend. A proof checks five chart stories at 400px and 200% text for cut words and readout clearance.
- **Line end label:**
  - It now keeps clear of every gridline, as well as of the line and its end dot. It moves away from its reading past any gridline in its band.
  - The value axis grows, a step at a time, until the label has room on its side: above a rising or flat line, below a falling one. The label only changes side when there's no room left.
  - A new `LineEndings` story has six line shapes (falling into the end, nearly flat, small values, gently rising, falling near flat, rising steeply). A proof checks each at 400px and 1000px, at 100% and 200% text, against the whole line, the dot, every gridline and the plot's edges.
- **Table toggle:** it's at least 48px wide, as well as 48px tall, with its words centred, so a one-word label such as "Table" is still a full target. The compact caption keeps the same room for it.

## 10.5.1

- Fix: `ConnectedButtonGroup` with `segmentWidth="equal"` no longer collapses to one column as a flex item (#176, consumer-h). Its auto-fit grid reported one column as its intrinsic width. The group, or its labelled field, now takes a flex basis of all its columns, capped at its row, so it stays on one row when there is room and wraps into equal columns only when the row is narrower. Outside a flex row nothing changes. A proof checks seven segments in one row at 1280px and 390px, and no page overflow at 360px with 200% text.

## 10.5.0

Loading states (#172), a compact chart header, a pale callout, theme title widths, and HeatGrid column labels at an interval (#174, #175, from consumer-h).

- **Loading** (#172): `LineChart`, `BarChart`, `HeatGrid` and `DataTable` take `loading?: string`, words such as "Loading followers". While it is set, the component is marked `aria-busy`, announces the words as a status, and keeps its loaded size so nothing shifts when the data arrives:
  - Charts keep the caption and hold the readout, plot, axis and toggle row with a placeholder.
  - `HeatGrid` keeps its headers, its cells become placeholders, and its legend keeps its room unseen.
  - `DataTable` keeps its headers and shows three placeholder rows or cards in place of `rows`.

  The placeholders pulse, and hold still under reduced motion. Proofs check that loading and loaded heights match at 390px and 1280px, that a placeholder row is as tall as a loaded one, and that the pulse stops under reduced motion. New: an internal `Placeholder`; the tokens `--kit-comp-placeholder-{container,shape,period}` and `sys.motion.period.pulse` (1600ms); hooks `[data-loading]` and `[data-placeholder]`.
- **Compact charts** (#175): `compact` on `LineChart` and `BarChart` puts the Table toggle at the end of the caption row and gives the readout one line, cut with an ellipsis (the table has every value). On a 390px phone the plot starts within 88px of the figure's top, against 124px before. An invisible copy of the toggle's words keeps room for it, so the caption never runs under it; a proof checks this at 100% and 200% text.
- **Low-emphasis callouts** (#175): `Callout` and `Banner` take `emphasis="low"`. It gives a pale wash of the status colour, on-surface words, links and buttons in the primary ink, and a start-edge bar in the status colour. A proof checks the words, links and buttons at 4.5:1 and the edge at 3:1, in every mode and contrast. Tokens: `--kit-comp-callout-{status}-low-{container,edge}`, `-low-label`, `-low-action`, `-low-edge-width`.
- **Title widths** (#175): `DataTable` card titles take `--kit-sys-typescale-title-medium-width` (new token `--kit-comp-data-table-card-title-width`). Chart and heat grid captions take the title-small width (`--kit-comp-{chart,heat-grid}-label-width`).
- **HeatGrid** `columnLabelEvery` (#174): shows the words of every nth column header in the wide form, such as 3 for every third hour. The other headers keep their words for assistive technology. In the turned form, every header shows its words.

## 10.4.0

Fixes from consumer-h's theme proof on 10.3.0 (#173):

- `DataTable`: a `wrap` column's header now wraps too (`__column[data-wrap]`), so a table with long headers fits its column rather than scrolling. A proof fits five columns with long headers in an 800px column.
- `DataTable` stacked cards: a field whose value is empty (`null`, `undefined`, `''` or a boolean) is left off the card, label included.
- `LineChart`: the end label sits beside the end dot on the side away from the line coming into it: below a falling line, above a rising one. It steps clear of the dot by half the dot's size. When a line falls into its last reading, the value axis keeps a fifth of its height clear under that reading for the label, with no extra ticks. A proof checks the label against the last segment, the dot and the plot's edges at three widths. The layout's `Callout` gains `side?: 'below'`.
- `HeatGrid`: the legend lists the 0 step only when some cell is 0, as it already did for no data.

## 10.3.0

- Fix: an outlined or text `Button` inside a success, warning or error `Callout` (and so `Banner`) takes the callout's label ink, as `Link` does, so it reads at 4.5:1 on the status container. A proof measures it for all three statuses in light and dark at every contrast level (#168, consumer-h).
- Fix, `LineChart` and `BarChart` (#169, consumer-h):
  - The callout reads away from the nearer edge of the plot and wraps within the room on that side, so it never leaves the plot, at any text size.
  - Each x label gets the room to its neighbours and wraps within it, so two never overlap. When the chart is narrow, the label before the last is hidden too, so the labels still shown stay two apart. With only the first and last shown, each gets half the distance between them. A proof scans 100% to 200% text from 360px to 1400px.
  - Whole-number readings get whole-number ticks. There's no callout when the highest bar is 0.
- `LineChart` and `BarChart` (#169): `subtitle?` (a line under the caption that describes the figure) and `headingLevel?` (2 to 6: the caption's label becomes that heading). Each line ends in a dot at its last reading (`__marker[data-end]`). The caption is now `__caption`, holding `__label` and `__subtitle`.
- `HeatGrid` (#170, consumer-h):
  - Fix: a folded run's words now span the whole row (`__fold`), so they never widen the header column.
  - Fix: hidden header words no longer stretch the page at 200% text; the scroll region holds them.
  - New: `shortRows?` and `shortColumns?` show short headers ("Mo") in place of `rows` and `columns` ("Monday"), which assistive technology reads.
  - New: `figures="marked"` shows words on marked cells only; the rest keep them for assistive technology and narrow to a swatch (`--kit-comp-heat-grid-swatch-size`).
  - New: `subtitle?` and `headingLevel?`, as on the charts.
- `DataTable` (#171, consumer-h):
  - A column's `wrap` lets its text take more lines (at least `--kit-comp-data-table-wrap-min-width`, 10rem) rather than widening the table.
  - A column's `cardOnly` shows it on stacked cards only.
  - `cardOrder="columns"` lays a card's fields in the columns' own order. The default stays `grouped`.
- Icons (#171): `info`, `trending_up`, `trending_down`, `download` and `table_chart`, from the same Material Symbols package.
- New tokens: `--kit-comp-{chart,heat-grid}-caption-gap`, `-subtitle` and `-subtitle-*`, `--kit-comp-heat-grid-swatch-size` and `--kit-comp-data-table-wrap-min-width`.
- New type: `HeadingLevel`.

## 10.2.0

- `DataTable` `spanCell(row)` (#167, consumer-h): returns `{ from, to, content }` to merge that row's columns from `from` to `to` (column keys, inclusive) into one cell, such as "Not available for this network" across the figures. The cell has `colSpan` and `[data-span]`; the row header stays. A span with unknown or reversed keys, or one that starts at the row header, is ignored. On a stacked card the spanned columns give way to one line, `kit-data-table__card-span`. New type `DataTableSpan`.
- Docs: `currentRowId` is the selected-row treatment for the row whose details are open beside the table (the selected tier, a start-edge bar and `aria-current`).

## 10.1.0

- `LineChart` and `BarChart` (#166, consumer-h): 1 to 3 series of `{ x: Date | number, y: number | null }` points, `formatX`, `formatY`, `xLabel`, `yLabel?`, `emptyLabel`, `tableLabel`, `chartLabel` and `missingLabel?`. They render complete markup without script.
  - The axes, readout and callout are HTML, so they grow with the text, and a narrow chart thins its x labels. X labels fall only on the readings' own x values.
  - A missing reading (`y: null`) keeps its place on the x axis and draws nothing: a line breaks, a bar is absent. A 0 bar is a tick on the baseline. A reading with no neighbour is a lone marker. Giving a range's x values with `y: null` spans the whole range.
  - Bars start at zero on a linear, uncapped axis. A line spans its readings; a flat line starts at zero. Both round to nice ticks and keep room above the highest reading.
  - With one series, the highest bar is labelled with its value and x, and a line's last reading with its value.
  - A row reserved above the plot shows the latest reading, or a hovered column's values with a crosshair and markers. It never covers anything.
  - After the first series, each adds a dash (lines) or a hatch or dot pattern (bars), plus a marker shape, so no series relies on colour. Two or more series get a legend.
  - The plot is hidden from assistive technology. A native toggle swaps the plot for a table of the values, one row per x value (`tableLabel`, then `chartLabel`); a missing reading reads `missingLabel`.
  - A proof measures, in light and dark at every contrast level, that every series mark reads at 3:1 on the page and every axis, readout and callout label at 4.5:1, with no axe violations.
- `HeatGrid` (#166): `rows`, `columns`, `cells` (`{ value: number | null, label, marked? }`), `formatValue`, `legendLabel`, `missingLabel?` and `emptyRunLabel?`, as a native table with row and column headers.
  - Every cell shows its value in words, with one of five fill steps as reinforcement: 0, then primary mixed into the top surface tier at 15%, 40%, 90% and 100%. A cell with no data is drawn apart from 0: a lower tier with a dashed edge.
  - A marked cell adds an outline outside the cell and bold words; pass a rank as its `label` where the figure doesn't fit.
  - A grid with more columns than rows turns in a container under 36rem, so its columns become rows. With `emptyRunLabel`, a run of two or more rows with no data folds into one labelled row.
  - A proof measures every cell label at 4.5:1 on its step and the marked outline at 3:1 on the page, in light and dark at every contrast level; another proves the turn.
  - A wide grid scrolls inside its own focusable region; cells are not focus stops. The legend names each step's range, and no data when there is any.
- New tokens: `--kit-comp-chart-*` and `--kit-comp-heat-grid-*`. `Chart` and `HeatGrid` each have their own CSS entry point.
- Fix: the tab row's reveal skips scrolling where the browser has no `scrollBy`, as the other scroll adapters already did.
- Dependency: none at run time. The chart maths, `d3-scale` 4.0.3 and `d3-shape` 3.2.1 (ISC), are development dependencies bundled into `dist/`. The advisory board chose them unanimously over Recharts and visx, for static markup, token styling and size. They are recorded in LICENSES.md and NOTICE. A boundary rule lets only the chart layout import them.

## 10.0.0 (2026-12-06)

Upgrade note: the class `kit-agenda__jump-label` and the jump's `--kit-comp-button-padding-inline` and `--kit-comp-button-gap` overrides under 20rem, all added in 9.28.0, are gone: the jump is now an `IconButton`. The gate counts their removal as a major. Code only breaks if it styles that class.

- `Agenda`: "Jump to today" is now a 48px tonal glyph square at every size. `jumpToTodayLabel` is its accessible name and tooltip. It floats in the spine's gutter, so it covers only the spine and day dots. In 9.28.0 the labelled button at the inline start covered day titles and the start of rows at 100% text. The proof now checks at every 40px scroll step, at 1280px and 390px, each at 100% and 200% text, that the button overlaps no day title, row or row action, so focus can never hide under it (#165, consumer-h).
- New token `--kit-comp-agenda-spine-gap` (16px; it was the 12px `column-gap`), between the spine and the days. With the 32px compact node it makes the 48px gutter. The days move 4px toward the inline end.
- The `EventCalendar` CSS entry point now ships `IconButton`'s CSS too, for the jump.

## 9.28.0

- `Agenda`: "Jump to today" now floats at the inline start, over the spine, nodes and times, instead of the inline end, where it covered row actions (axe target-size, WCAG 2.5.8). When the agenda is under 20rem wide (a phone at large text), it shows only the new `today` glyph in a 48px square. Its words stay its accessible name. A focused row it would cover scrolls clear of it (WCAG 2.4.11). A proof scrolls the story in 40px steps at four sizes and checks that it covers no row action and that axe target-size passes at every step (#164, consumer-h).
- `ui-kit/icons`: adds `today` (Material Symbols).

## 9.27.0

- `Avatar` as an `IconButton`'s icon (an account menu, say) is 32px with 14px initials, in px, via the new `--kit-comp-icon-button-avatar-size`, `-avatar-label-size` and `-avatar-label-line-height`. At 200% text it no longer grows to 80px, past its 48px button and out of a 64px `TopAppBar`. The button's label carries the name (#162, consumer-h).
- `EventCalendar` `emptyDayLabelFor(day)`: the word for one empty day, in place of `emptyDayLabel`, so a day the app hasn't read whole can say something else, or nothing with an empty string. It's a new optional prop rather than widening `emptyDayLabel` to a function, because widening an existing prop's type is a major under the contract gate (#163, consumer-h).

## 9.26.0

- `Link` inside a success, warning or error `Callout` (and so `Banner`) takes the callout's label ink, so it keeps 4.5:1 on the status container. It stays underlined, so it never relies on colour alone (#158, consumer-h).
- `Callout`: the text and the action now share a wrapping row (`kit-callout__main`). When the text would get narrower than `--kit-comp-callout-content-min-size` (16rem), the action moves under it, flush with the text, so a phone at 200% text no longer scrolls sideways. In `Banner` the dismiss control moves with the action (#159, consumer-h).
- `TopAppBar`: `--kit-comp-top-app-bar-height` is now 64px rather than 4rem, so large root text no longer doubles the bar. It's still a least height: the bar grows to fit its content, and targets stay 48px (#160, consumer-h).
- `ui-kit-theme`: a generated `primary`, the link ink, now steps away from the surfaces until it reads at 4.5:1 on every surface tier, not only on `surface`. Themes that pin darker container tiers no longer drop links under 4.5:1 on cards. A pinned `primary` is used as given, and the tool now fails it, naming the tier, when it's under 4.5:1 on any surface tier. The kit's own presets are unchanged (#161, consumer-h).

## 9.25.0

- `TopAppBar` and `TabLinks` on pages that run no script (#157, consumer-h): both are now stated, in the README, and tested to render complete markup with `renderToStaticMarkup`. That covers real links, `aria-current`, badge names and a natively scrolling tab row, with no hydration.
- `ui-kit-theme --system-mode` (#157): the generated theme also applies its dark roles under `@media (prefers-color-scheme: dark)` wherever no `data-mode` is set, so a page without script follows the system setting. An explicit `data-mode` still wins. Without the flag the output is unchanged.
- `Agenda` `autoLoad: { earlier?, later? }` (#154, consumer-h): set an end to false and it loads only from its button, which stays. Both ends still load on sight by default.
- `Agenda` `coveredDays(day)` (#154): with `emptyRuns="collapse"`, only days the app has read whole are shown as empty runs; other gaps are left out.
- `EventEntry.repeats` (#155, consumer-h): the word, such as "Repeats", said after the status and drawn as the repeat glyph. A `projected` entry, which already shows that glyph, gets only the word. It takes the word, not a boolean, because the kit ships no words of its own.
- `FileButton` (#156, consumer-h): a button that opens the file picker and sorts the picks by `FileDrop`'s `accept`, `multiple` and `maxSize` rules, calling `onFiles` and `onReject` the same way. It takes `Button`'s `variant` (`tonal` by default) and has no drop region. `FileDrop` now shares its sorting.

## 9.24.1

- `EventCalendar` and `Agenda`: an entry with both `href` and `onOpenEntry` now calls `onOpenEntry` on a plain click and stops the browser loading the page, so client routing no longer ends in a full navigation. New-tab, new-window and other modified clicks keep the link's own behaviour (#153, consumer-h).
- `maxMarks` documented as slots that include the "+N" chip: 4 shows three marks and "+7" for ten.

## 9.24.0

- `EventCalendar`: new component, a calendar the app feeds with dated entries (#150, consumer-h). `view="week"` shows seven day columns, or the same week as a strip (`weekLayout`, `auto` by default: the strip when a column would be under 7.5rem, so on a phone or at large text); `view="month"` a month grid.
  - Each day shows its `summarize` line and a meter on one fixed scale (`meter.max`, 10). An empty week day shows `emptyDayLabel`; an empty month day only its numeral.
  - Today is the visible `todayLabel` and a 2px outline, plus the tertiary head strip in columns and wide month cells. Selected is the secondary-container fill, an outline and a check.
  - A day over `maxPerDay` (6 in the week, 3 in the month) lists one fewer and a `viewAll` or `more` button that calls `onOpenDay`. Month cells under 7.5rem show the count and the most urgent status glyph.
  - Entries (`EventEntry`) have a time, a title, marks folding past `maxMarks`, and a status glyph with its word. `draft` and `projected` add a dashed outline. Each is one link or button at least 48px; `renderEntry` replaces it.
  - `role="grid"`: arrow keys, Home and End, Page Up and Page Down; one tab stop, and Tab enters the focused day's entries. A move past the span calls the new `onAnchorChange`. `isLoading` draws skeletons; `error` replaces the grid.
- `Agenda`: new component, the same entries as one list through time (#151, consumer-h). A spine with a node per day; each day a section with a sticky h3 band (the date once, its count) under `--kit-comp-agenda-sticky-top` (the app sets it to its own sticky bars' height; the issue's `--kit-sticky-top` would be the kit's first token no theme defines).
  - Rows are one line when wide, two lines on a phone, stacked at large text; `entryAction` sits outside the row's link. Rows before now are in secondary ink, and the now line (`nowMinutes`, `nowLabel`) crosses the spine. Today is its word and a ringed node.
  - Both ends load (`hasEarlier`, `onLoadEarlier` and so on), from a button or when the end scrolls into view, with skeletons, errors in place and end labels. Loading earlier days keeps the reading position, which the agenda holds itself rather than relying on browser scroll anchoring. `loadedLabel` is announced politely.
  - `emptyRuns="collapse"` shows a run of empty days as one line. "Jump to today" floats while today is out of view. Arrow keys, Home and End move between rows, with one row in the tab order.
  - Additions to the issue's API: `loadedLabel`, for the announcement, and `maxMarks`.

## 9.23.0

- `TabLinks` as primary navigation (#152, consumer-h):
  - `keepCurrentInView` (on by default for `primary`) scrolls the current tab into view on mount and whenever `current` changes; the row scrolls alone, never the page.
  - `overflowHint` (`auto` by default, or `none`): an edge with more tabs past it fades, and on a fine pointer a 48px button there scrolls the row. The buttons are out of the tab order and hidden from assistive technology, since Tab reaches every link.
  - `TabLink.badge` (`{ label, count?, status? }`) takes the place of `count`: it shows the number (999+ above 999), or a dot without one, and its `label` is read after the name ("Week, 2 need you"). `status: 'error'` adds the error glyph to the error fill, so the tone never rests on colour alone.
  - A tab is its line plus 8px tall at large text sizes, never under 48px (`--kit-comp-tabs-padding-block`).
  - The links row now draws the fill and the divider on `kit-tab-links__row`, around the list. New tokens `--kit-comp-tabs-badge-*`, `--kit-comp-tabs-fade-size` and `--kit-comp-tabs-scroll-button-*`.
- `TopAppBar` (#152, consumer-h): `titleAs="label"` shows the title as plain text, not a heading, for a page with its own h1; `hideTitleBelow` (a width in rem) hides the title on a narrower bar instead of shortening it, by CSS alone, with the actions kept at the bar's end. Hook `[data-hide-title]`.
- `ui-kit/icons`: new glyph `chevron_left`.

## 9.22.0

- `TopAppBar`: optional `titleWrap` lets the title wrap onto more lines, with the bar growing, instead of ending in an ellipsis, so every word stays readable at large text sizes. A bar under 20rem wide (a phone at large text) gives the title its own row under the navigation and actions, as M3's medium bar does; at default text a phone bar keeps its one row. Hook `[data-title-wrap]`, token `--kit-comp-top-app-bar-title-wrap-padding-block` (#110, consumer-a).
- `Timeline`: new component, an ordered sequence on a vertical rail whose nodes hold fields. `Timeline.Node` has a `marker` (`filled` disc, `ring`, `error` square, `end` bar), an optional `time` line in tertiary text, content, and an optional `connector`: content on the rail before the node, such as the wait since the one above, inside that node's list item. Markers are `aria-hidden`; their meaning is read as a word (`markerLabels`, or a node's `markerLabel`). Content sets the height and the rail stretches with it. Tokens `--kit-comp-timeline-*` (#148, consumer-h).
- `ChipGroup`: new component, a wrapping list of chips that folds a set of `foldFrom` (6) or more to its first `maxVisible` (4), with a text button, "+N more" then "Show fewer" (`moreLabel`, `lessLabel`), that shows the rest in place; it has `aria-expanded` and `aria-controls` and keeps focus. Folded chips are not rendered. A smaller set shows whole, so it never offers "+1 more". Token `--kit-comp-chip-group-gap` (#149, consumer-h).
- `ui-kit/icons`: new glyphs `schedule`, `edit_note`, `call_split`, `block`, `arrow_downward` and `add` (#147, consumer-h). A two-glyph Chip `icon` was not added; `call_split` covers the case.

## 9.21.0

- `CheckboxGroup`: new component, several independent choices under one label (React Aria `CheckboxGroup`). The label names the group in the same type role as a `RadioGroup`'s (title-small), with an optional `description`, `error`, `isRequired`, `isDisabled` and `orientation`; `value`, `defaultValue` and `onChange` take the chosen items' values. The items are kit `Checkbox` elements with a `value` and an optional `description`. React Aria reads the group's description after each item's own. Tokens `--kit-comp-checkbox-group-gap`, `--kit-comp-checkbox-group-label`, `--kit-comp-checkbox-group-label-*` (#146, consumer-h).

## 9.20.0

- `DataTable`: optional `layout`: `table` (default), `stacked` (one card per row in a list) or `auto` (cards while the table's own width is under 40rem, so larger text stacks sooner; the breakpoint is fixed because CSS cannot query a custom property). A column's optional `stackedRole` (`title` | `line` | `figure` | `hidden`) places it on the card; by default the first column is the title, other text columns are lines and numeric columns are label-over-figure pairs. With `rowHref` the title is the card's one link, stretched over the card. The sorted column's figure comes first on a filled container, and its label is followed by a hidden "sorted ascending" or "sorted descending" (optional `sortLabels`). The current row's card gets `aria-current`, the selected tier and a start-edge bar. Cards have no header, so a stacked table is sorted by the caller's own control. New types `DataTableLayout`, `DataTableStackedRole`, `DataTableSortLabels`; root hook `[data-layout]`; tokens `--kit-comp-data-table-cards-*`, `-card-*`, `-sorted-figure-*` (#142, consumer-h).
- `Steps`: new component, a compact non-interactive track of checkpoints in one line that wraps: done (a filled tick), current (a thick ring, `aria-current="step"`, with an optional `detail` such as its date) and upcoming (a thin ring). An ordered list; each state is also a word read after the label (`stateLabels`, "done", "next" and "later" by default). Tokens `--kit-comp-steps-*` (#143, consumer-h).
- `DayMarks`: a mark's optional `repeats` draws a repeat glyph after its text; optional `projected` marks a planned occurrence that is not yet real with a dashed outline in place of the status glyph, in lower emphasis, and collapses to a thin ring. Say "repeats" and "planned" in `describeDay`. Hook `[data-projected]`, tokens `--kit-comp-month-grid-marks-repeat-size`, `-projected-outline`, `-projected-label`, `-projected-shape` (#144, consumer-h).
- `Chip`: new status `projected` for something planned but not yet real, such as an upcoming date: a dashed outline, no fill, on-surface-variant text. Tokens `--kit-comp-chip-status-projected-outline`, `-projected-label` (#144, consumer-h).
- `ui-kit/icons`: new glyphs `repeat` and `monitoring`. Material Symbols has no `insights` glyph (that name is from the older Material Icons set); `monitoring` is its closest chart glyph, and `bar_chart` was already in the set (#145, consumer-h).

## 9.19.0

- `Dialog`: in a window at least 30rem tall, the title and the actions stay in view and only the content scrolls, as in M3's scrolling dialogs, with a divider at each edge that has content scrolled past it (tokens `--kit-comp-dialog-divider`, `--kit-comp-dialog-divider-width`). A shorter window, such as a phone at 200% text, still scrolls the whole dialog, so the fixed parts never crowd the content out. CSS only, no new props (#140, consumer-h).
- `Checkbox`: optional `description`, a line under the label on its start edge, tied by `aria-describedby` and not part of the name. It does not fade when the checkbox is disabled. With it, a column `kit-checkbox-field` holds the checkbox and `kit-checkbox-field__description`; `className` and `ref` stay on the checkbox. Tokens `--kit-comp-checkbox-description`, `--kit-comp-checkbox-description-*` (#141, consumer-h).

## 9.18.0

- `DayMarks`: new status `draft`, for an unfinished item planned for the day: the neutral ring, half filled, so it differs from a waiting item by shape even when the marks collapse to bare glyphs on a narrow grid. Same colour as `neutral` (token `--kit-comp-month-grid-marks-neutral`). `DayMarkStatus` gains `'draft'`; say "draft" in `describeDay` as before (#139, consumer-h).

## 9.17.1

- `DateTimePicker` (display variant, `descriptionPlacement="inline"`): the space between the bar and the description is now an indent inside the description, clipped with it, so a description with no room leaves the bar the whole row. The grid's column gap used to take that space from the bar and wrap the figure. Bug fix (#137, consumer-h).
- `ConnectedButtonGroup`, `TextField`, `Rating`: a disabled field's description no longer fades with its label. It is often the reason the field is disabled, so it keeps its normal colour and AA contrast. The label, the control and Rating's value still fade. Bug fix (#138, consumer-h).

## 9.17.0

- `ConnectedButtonGroup`: optional `segmentWidth="equal"` lays short segments out in equal columns of at least the target size, with tight padding (tokens `--kit-comp-connected-button-group-equal-padding-inline`, `-equal-icon-gap`), so seven weekday initials fit one 390px phone row and choosing one never changes widths. A row too narrow for all of them wraps into equal columns instead of stretching the last row. Horizontal only. New type `ConnectedButtonGroupSegmentWidth`, group hook `[data-segment-width]` (#136, consumer-h).
- `ConnectedButtonGroup.Item`: optional `aria-label`, the full name for a short visible label, such as "Monday" for "M" (#136).

## 9.16.1

- `DateTimePicker` (display variant, `descriptionPlacement="inline"`): in a tight row the description now shrinks to nothing instead of wrapping under the bar, so it never makes the bar taller (it was adding about 46px beside a fixed-width button on a phone). The popover still repeats the description. The same holds at 200% text, where it used to move under the bar. Bug fix (#135, consumer-h).

## 9.16.0

- `DayMarks`: the mark texts and the count are drawn as CSS generated content, so a `MonthGrid` day using them passes axe's label-in-name check (the day's name is its date and `describeDay`). Screen readers still hear only `describeDay`. Bug fix (#134, consumer-h).
- `MonthGrid`: optional `header="none"` drops the month heading and paging buttons for a page whose own header names and pages the month; the grid keeps its name, and Page Up and Page Down still page. New type `MonthGridHeader`, root hook `[data-header]` (#128, consumer-h).
- `ListItem`: new tokens `--kit-comp-list-current-indicator` and `--kit-comp-list-current-indicator-width`, a bar at the current row's start edge. The width is 0 by default, so lists look as before; set it, such as to 4px, to mark the current row by a bar as well (#129, consumer-h).
- `List`: new token `--kit-comp-list-container`, the list's own fill, `transparent` by default, for a list on a coloured band (#131, consumer-h).
- `Sheet`: optional `size="full"` fills a narrow window from top to bottom with no corners (token `--kit-comp-sheet-full-shape`); a wider window keeps the full-height side sheet. Optional `pinned` is a block under the title, such as a search field, that stays while the body scrolls (class `kit-sheet__pinned`). New type `SheetSize`, hook `[data-size]` (#130, consumer-h).
- `FileDrop`: optional `layout="inline"` sets the button and the content on one line, wrapping only when out of room (tokens `--kit-comp-file-drop-inline-gap`, `-inline-content-min`; hook `[data-layout]`), and `buttonVariant="filled"` for a band where a tonal button would not stand out. New types `FileDropLayout`, `FileDropButtonVariant` (#132, consumer-h).
- `MediaGrid.Item`: optional `status`, a short opaque chip with a raised edge at the picture's top end, such as "In this post", read with the item; the caption keeps its detail line. Class `kit-media-grid__status`, tokens `--kit-comp-media-grid-status-*` (#133, consumer-h).

## 9.15.0

- `MonthGrid`: new tokens `--kit-comp-month-grid-today-container` and `--kit-comp-month-grid-today-label`, today's fill and ink, so a theme can mark today with a strong fill as well as the outline. The defaults are the plain cell's fill and ink, so today looks as before. A selected today keeps the selected fill, and `DayMarks` on today take the today ink (#127, consumer-h).

## 9.14.0

- `DateTimePicker` (display variant): optional `size="compact"` puts the figure in headline type on a slimmer bar (about 48px), and `descriptionPlacement="inline"` puts the description beside the bar on one line, cut off with an ellipsis (an error still goes below), so the date, a reason and an action fit a 72px phone bar. With 200% text the description moves under the bar instead of shrinking to nothing. New types `DateTimePickerSize` and `DateTimePickerDescriptionPlacement`, root hooks `[data-size]` and `[data-description]`, tokens `--kit-comp-calendar-display-compact-*` (#123, consumer-h).
- `DateTimePicker` (display variant): the trigger now takes the kit's body face from the new token `--kit-comp-calendar-display-trigger-font` instead of the browser's default button font. Bug fix (#124, consumer-h).
- `DateTimePicker` (display variant): without a drawn `label`, the trigger is named by `aria-label` or `aria-labelledby` followed by the moment, and `aria-labelledby` no longer points at a label that is not rendered. Bug fix (#125, consumer-h).
- `Grid`: the medium and expanded widths are now 34.5rem and 47.5rem (552px and 760px at default text), so larger text collapses the columns as a narrower window would; at 200% text a grid needs 1104px for 8 columns and 1520px for 12. Pages at default text size look the same. An intentional layout change for people with large text (#126, consumer-h).

## 9.13.0

- `DayMarks`: a ready content for `MonthGrid`'s `renderDay`, a compact list of a day's items: each a status glyph, an optional icon and a short text, up to `max` (3), then a count (`more(hidden)`, "+N" by default). Each status (`neutral`, `success`, `warning`, `error`) has its own glyph shape (a ring, a dot, a triangle, a square) beside its colour. In a month grid narrower than 36rem, such as on a phone, the marks collapse to a row of glyphs and the count. Visual only, like all `renderDay` content: `describeDay` keeps the spoken words. New types `DayMark`, `DayMarkStatus`, `DayMarksProps`, classes `kit-day-marks*`, tokens `--kit-comp-month-grid-marks-*` (#120, consumer-h).
- `MediaGrid`: a new grid of picture and video thumbnails on React Aria `GridList`, with arrow-key navigation and `onAction` to open an item. `selectionMode="multiple"` adds a 24px+ check box to each picture; a chosen item has a filled check and a thick ring, and `showOrder` numbers the chosen items in choosing order (`selectedKeys` and `onSelectionChange` use an array in that order). `disabledKeys` cannot be chosen but stay focusable and show their `disabledReason`; `kind="video"` draws a video mark. `MediaGrid.Item` takes `id`, `label`, `thumb`, `name`, `detail`, `kind` and `disabledReason`. New types `MediaGridProps`, `MediaGridItemProps`, `MediaGridSelectionMode`, classes `kit-media-grid*`, hooks `[data-selection-mode]`, `[data-kind]`, `[data-unavailable]`, tokens `--kit-comp-media-grid-*` (#121, consumer-h).
- `ui-kit/icons`: `delete` and `videocam` (#122, consumer-h).

## 9.12.0

- `Grid.Item`: optional `rowSpan` (wide grid) and `rowSpanMedium` (medium grid), 1–6 rows, so a tall tile sits beside stacked tiles in one grid with one reading order. A compact grid and any `[data-comfort]` ancestor still give each item one row, and items never move out of DOM order to fill a gap. New type `GridRowSpan`, hooks `[data-row-span]` and `[data-row-span-medium]` above one row (#117, consumer-h).
- `Card`: optional `include` (`CardInclude`: `isIncluded`, `onIncludedChange`, `empty`, `addLabel`, `removeLabel`, `isDisabled`) makes a card one of a set the person includes or leaves out. Left out, it is an empty slot with no fill, a dashed edge, a leading plus and the `empty` content, the whole tile one button named `addLabel`; included, it takes its variant's fill and a solid `secondary` edge, holds the content, and shows a square check badge (house corner) in its top end corner that leaves it out again. Focus follows a press to the other state's button. `action` is ignored while `include` is set. New classes `kit-card__add`, `kit-card__plus`, `kit-card__empty`, `kit-card__badge`, hook `[data-include]` and tokens `--kit-comp-card-empty-*`, `--kit-comp-card-included-outline*` and `--kit-comp-card-badge-*` (#118, consumer-h).
- Shape: a new tile corner, `--kit-sys-shape-tile` (from `--kit-ref-shape-tile`, 12px), for a card laid out as a large content tile: `--kit-comp-card-shape: var(--kit-sys-shape-tile)`. Card shapes stay the house corner by default, and controls inside a tile keep it. `kit/house-shape` accepts the tile token on `--kit-comp-card-shape` only and takes the tile value as an option (`{ tile: '12px' }`) (#119, consumer-h).
- Package: the per-component Card CSS now includes the shared mark CSS its selected check needs. Bug fix.

## 9.11.0

- `DateTimePicker`: one moment, a day and a time to the minute, as an ISO local date-time (`YYYY-MM-DDTHH:mm`), with `minValue`, `maxValue` and `hourCycle`. Its popover holds the month and a time field with keyboard entry, and stays open after a day is chosen so the time can follow; the description (such as the time zone) is repeated under the time field. `variant="field"` (the default) is the filled field with day and time segments; `variant="display"` shows the moment as the screen's lead figure, in display type on a filled bar that opens the picker, with `placeholder` while empty. New types `DateTimePickerProps` and `DateTimePickerVariant`, classes `kit-date-time-picker*`, hook `[data-variant]` and tokens `--kit-comp-calendar-display-*` and `--kit-comp-calendar-time-gap` (#116, consumer-h).
- `DatePicker` and `DateRangePicker`: the calendar popover is never wider than the window, so at large text on a phone it uses the calendar's narrow layout instead of running off the screen. Bug fix.
- Contract gate: a line that only gains or loses an `import("…").` qualifier is no longer a change.

## 9.10.0

- `FileDrop`: optional `actionPlacement` (`'start'`, the default, or `'end'`) puts the file picker button after the wrapped content, in reading and focus order, so a whole editor card can take drops while its button follows the text. New type `FileDropActionPlacement` (#115, consumer-h).

## 9.9.0

- `Chip`: new token `--kit-comp-chip-container`, the fill of an unchosen chip. It is `transparent` by default, so chips look as before; a theme sets a surface-container tier so chips on a tinted page are not painted the page colour (#113, consumer-h).
- `ConnectedButtonGroup`: optional `isRequired` (an asterisk after the drawn label, named by `requiredLabel`, default "required"), `isInvalid` and `error` (the label, the error line and unchosen segments' outlines in the error colour; `error` replaces the description under the group and becomes its accessible description). A single-choice group (a radiogroup) also gets `aria-required` and `aria-invalid`. New hook `[data-invalid]` on the field, class `kit-connected-button-group-field__error` and token `--kit-comp-connected-button-group-error` (#114, consumer-h).

## 9.8.0

- `NavigationBar` and `NavigationRail`: optional `footerMenu` turns the footer into a button that opens a kit `Menu` of commands, such as the reader's account with Sign out, and `onFooterAction` runs the chosen item's id (#112). The button keeps the destination look and target, is announced as a menu button with `aria-expanded`, is drawn pressed while its menu is open and is never current; the footer's `href` is then unused and `onNavigate` is not called. The menu opens above the bar when there is no room below. The per-component Navigation CSS now includes the Menu's CSS.

## 9.7.1

- `ListItem`: at large text the label and trailing text wrap inside their own columns instead of overlapping or pushing the page sideways (#111, consumer-a). A word wider than its column breaks; trailing text shrinks and wraps, aligned to the end, and takes at most 40% of the row. Bug fix; rows that fit look as before.

## 9.7.0

- `ui-kit/icons`: `arrow_back`, `arrow_forward`, `chevron_right`, `menu_book`, `bar_chart`, `person`, `play_arrow` and `pause`, for back and next actions, list rows that open a page, navigation destinations and a media control (#109, consumer-a). Copied unmodified from Material Symbols 0.47.1, like the rest.

## 9.6.0

- `TextArea`: optional `autoGrow` makes the field grow with its text, or with its placeholder while empty, instead of scrolling, so nothing is cut off at large text sizes or in narrow columns; `rows` is then the fewest lines and optional `maxRows` the most before it scrolls. A hidden copy of the text sizes the field, so it works in every browser without measuring; the resize grip is off while it grows. New classes `kit-text-area__grow` and `kit-text-area__mirror` (#108, consumer-e).
- Contract gate: optional props added beside a naming union (`{ … } & FieldNaming`, as every labelled field's props are) are now a minor, as for any other props type.

## 9.5.0

- `ui-kit/icons`: `expand_more` and `expand_less`, the downward and upward chevrons for a control that opens a menu or more content (#106, consumer-a). They are Material Symbols' `keyboard_arrow_down` and `keyboard_arrow_up` glyphs. `IconName` is now written out as a union; its members are unchanged apart from the two new ones.
- `Grid`: 4 columns on a compact grid, 8 from 552px of its own width (medium) and 12 from 760px (expanded), following Material's window classes. `Grid.Item` gains optional `spanMedium` (1–8) and `spanCompact` (1–4); each defaults to the full width, so existing grids lay out as before. `as="ul"` or `as="ol"` renders the grid as a list with each item a list item (the item's `ref` is then the `kit-grid__content` box inside it). New types `GridMediumSpan`, `GridCompactSpan` and `GridElement`, hooks `data-span-medium` and `data-span-compact`, and class `kit-grid__content` (#107, consumer-a).
- Contract gate: a value typed as an array of a string-literal union (written out, or through an alias in the same file) may gain members in a minor, and removing a declaration the `.d.ts` never exported is not a change by itself. So a new icon is now a minor.

## 9.4.1

- Calendar family at large text in a narrow column: day figures leave clear space between neighbours, so the dashed strikes of adjacent past days no longer run together (#105). Bug fix; figures shrink slightly sooner (two digits get 1.5em of a column, was 1.4em).

## 9.4.0

- Calendar family (Calendar, RangeCalendar, MonthGrid, the picker popovers): fits a narrow column at large text (#104). Below 20rem wide (200% text in a phone column, say) the side padding and day gaps become fixed hairlines and the day figures shrink only as far as two digits need to fit a column; below 16rem the weekday row uses narrow names (one letter in English). Days stay at least 24px targets. At a full phone width, 200% text keeps its full size.
- Calendar family: days that can't be picked (outside `minValue`/`maxValue`, and a neighbouring month's day past them) are faint and struck through in the disabled line style (dashed; unavailable days stay struck solid), without the dashed tile edge, and the paging button with no month to go to drops its edge too, so none reads as a choice (#103). Bug fix: the edge made them look selectable.
- New classes `kit-calendar__weekday-short` and `kit-calendar__weekday-narrow` inside each weekday cell.

## 9.3.0

- Button: new `secondary` variant, a filled button in the secondary colour, stronger than `tonal`, for a second brand colour on a hero or landing action (#102). Tokens `--kit-comp-button-secondary-container` and `--kit-comp-button-secondary-label`.
- Contract gate: additions are a minor at most. Any string-literal union may gain members, and any plain object type may gain optional members, in a minor; the `@openUnion` registry (`open-unions.txt`) is retired. Removals, narrowing, new required members and changed signatures stay majors. Code that switches exhaustively over a kit union needs a `default` branch.

## 9.2.0 (2026-12-02)

- `ChoiceTileGroup.Tile`: optional `isExpanded` and `controls`, rendered as `aria-expanded` and `aria-controls` on the tile button, for a tile that shows or hides more content, such as "Other" revealing a text field. Tiles without them render as before. The gate classifies this as a minor (#101, consumer-e).

## 9.1.1 (2026-12-02)

- Contract gate: a changed existing declaration may ship in a minor when the gate proves it is one of two additions, optional props added to a component's props type (every existing member, its optionality, readonly and resolved type unchanged), or members added to a string-literal union the previous release listed as open. Everything else, and any line it cannot classify, stays a major. The compiler now records the structure behind `api.txt` in `contract/api-shapes.txt`, and `contract/open-unions.txt` lists the open unions (tag `@openUnion`). Snapshots from before this release have no structure, so against them every changed line stays a major; this release ships no API change and snapshots the structure, so the next release can use it. The compatibility promise now says that code which enumerates props or open-union members exhaustively may break in a minor (README, "Versioning and compatibility").
- No union is open yet. `IconName` stays closed, because opening a union is itself a major: a new icon is still a major.

## 9.1.0 (2026-12-02)

A fix, with one new state hook, so the next release is at least a minor.

- NavigationBar fits a phone zoomed to 200% (a 201px window) (#100, consumer-e).
  - When even the 100% text size can't fit a share's widest word, the bar hides all its labels together and shows icons only, never a mix. Each label stays its link's accessible name, and the current destination keeps its filled indicator. No label breaks inside a word any more. New hook: `[data-labels="hidden"]` on the bar.
  - A share narrower than 48px lets its target shrink to the 24px floor, so the bar no longer outgrows the window and clips its last item. Icons shrink with the indicator.
  - Bar items get a small inline padding (4px, at most 5% of a share), so labels that fill their shares no longer touch. At 200% text this shrinks labels a little more.
  - At 100% text on a normal phone nothing changes.

## 9.0.0 (2026-12-02)

Upgrade note: `ComboBoxProps` gains an optional prop and `IconName` gains `search` and `globe`. The gate counts both as a major. Code only breaks if it switches exhaustively over `IconName`. Otherwise no change is needed.

- ChoiceTileGroup, `ChoiceTileGroup.Tile`: one-tap single choice as a grid of equal-height tiles, for a question with about four to eight answers. Each tile has a decorative `icon` centred above a centred label that wraps between words. A container query sets two columns, three from 30rem of container width, and one below 18rem, which a phone reaches only at large text sizes. Rows take the tallest tile's height, and tiles grow with the text, which never shrinks. Like ChoiceList it is a named list of buttons with `aria-pressed`, so a press answers at once; radios would answer as the arrow keys move. States: chosen (secondary container, solid outline, bolder label and a check mark), `isBusy` (a spinner in the icon slot, `aria-busy`, React Aria's pending button) and `isDisabled` per tile or for the group (dashed edge, a quieter but readable label, still focusable). Exports `ChoiceTileGroupProps`, `ChoiceTileProps`; classes `kit-choice-tile-group*`, `kit-choice-tile*`; hooks `[data-selected]`, `[data-disabled]`, `[data-busy]`; tokens `comp.choice-tile-group.*`; `ui-kit/css/ChoiceTileGroup.css` (#99, consumer-e).
- Icons: `search` and `globe` (the Material Symbols `public` glyph), from Material Symbols like the rest (#99, consumer-e).
- ComboBox: `menuTrigger` (`'input' | 'focus' | 'manual'`, React Aria's, default `input`). `focus` opens the list as soon as the field gets focus, before anything is typed, such as for a short list of saved entries. `manual` opens it only through the button or the keyboard (#98, consumer-d).
- ComboBox: its status region carries React Aria's `data-live-announcer` marker only while the list is open. A modal opened over a form that holds a closed ComboBox now hides the form as a whole, so the form's scroll container is no longer left exposed (axe `scrollable-region-focusable`) and the status region is no longer read behind the modal (#97, consumer-d).

## 8.2.0

Three fixes. Nothing changes in the public API. It's a minor only because two internal port types join the type declarations.

- NavigationBar labels break only between words (#96, consumer-d).
  - When a single word doesn't fit its share, as with five destinations at 200% text, the bar shrinks every label by one factor, just enough for the longest word to fit.
  - It never shrinks below the label's size at 100% text, and tracking scales too, so a shrunk label looks like the 100% one. At 100% text nothing changes.
  - A word that doesn't fit even then falls back to a hyphen where the browser hyphenates, else a break.
  - The rail grows with the text and isn't affected.
- IconButton centres content larger than its 24px icon slot, such as a 40px Avatar, on the button, its state layer and focus ring. That content keeps its own size (#95, consumer-d). Drop any local `inline-size`/`block-size: auto` override.
- Calendar: a neighbouring month's day past `minValue` or `maxValue` keeps the dashed disabled edge, like in-month ones. In-range neighbouring days stay muted (#94, consumer-e).

## 8.1.0

Additions for consumer-a, to cut first-visit size; nothing changes for existing code.

- Presets: each shipped preset also comes split. `presets/<preset>/system.css` holds the reference and system tokens with the scheme, contrast, density and motion switches. `presets/<preset>/<Component>.css` holds that component's `--kit-comp-*` tokens plus those of the components and parts it reads. Import system.css and the parts a page uses. `presets/<preset>.css` is unchanged. The files are generated from it, and a test proves they add up to exactly its declarations. On a page using six common components, the theme CSS drops from about 9.8 KB to 4.7 KB gzip (#92).
- TooltiplessIconButton: IconButton without the tooltip, in its own module. A page that only uses it carries none of React Aria's tooltip or positioning code, about 6.4 KB gzip less. `label` stays the accessible name. Prefer IconButton where a visible tooltip helps pointer users. Importing IconButton anywhere on the page brings the tooltip back. The release's package check proves the saving. Exports `TooltiplessIconButtonProps` (#93).

## 8.0.0

For consumer-a; nothing is removed or renamed.

Upgrade note: Button's props and `Destination` gain optional props, and the gate counts that as a major. No code change is needed.

- Button (action and link forms): `aria-current` is now typed and documented; React Aria already forwarded it. `aria-description` is read after the name as the button's description. The kit renders it as a hidden element referenced by `aria-describedby`, merged after any caller's ids, since the native attribute is still an ARIA 1.3 draft with uneven screen reader support (#91).
- Navigation `Destination`: `description`, read after the name as the link's accessible description and never shown. It works for items and the footer, and a badge still joins the name (#91).

## 7.0.0

For consumers a and e; nothing is removed or renamed.

Upgrade note: `IconName` gains `undo`, and `SelectOptionProps`, `NavigationProps` and `PageSectionProps` gain optional props. The gate counts that as a major. Code only breaks if it switches exhaustively over `IconName`.

- Rating: a row of N icon choices, such as a 1–5 rating. It is built on React Aria's RadioGroup (horizontal), so it has roving tabindex and arrows; the kit adds Home and End. The caller passes `icon` (unchosen) and `selectedIcon` (chosen), so chosen differs by shape. Hover previews a value without choosing it. `valueText(n, max)` (default "n of max") names each option, and `showValue` shows the chosen one beside the row. It has `description`, `error`, `isInvalid`, `isDisabled`, `isReadOnly` and `isRequired`, like the other fields. Exports `RatingProps`; classes `kit-rating*`; hooks `[data-filled]`, `[data-preview]`; tokens `comp.rating.*` (#90).
- NavigationRail, NavigationBar: `footer`, one destination after the main list, such as an account entry. It sits outside the list, has the destination look and `aria-current`, and is routed like the items. In the rail it is pinned to the foot below a rule; in the bar it takes the trailing share after a rule. Class `kit-navigation__footer`; tokens `comp.navigation.footer-divider*` (#89).
- Icons: `undo`, from Material Symbols like the rest (#86).
- NativeSelect.Option (and `Select.Option`): `lang`, the language of the option's text, for language pickers (WCAG 3.1.2) (#87).
- PageSection: `titleRef`, the title heading, which then takes `tabIndex={-1}`, so a page opened at a section can move focus to its title on arrival. The title shows the focus ring (#88).

## 6.0.0

For consumer-a; nothing is removed or renamed.

Upgrade note: `ChoiceListProps`, `ChoiceListItemProps` and `LinkProps` gain optional props, and the gate counts that as a major. No code change is needed. `dist/` now holds one module per source file instead of one shared chunk. Import paths are unchanged, so only code that reached into `dist/shared-*.js` breaks.

- Build: dist keeps one module per source file (`preserveModules`), so a component used only in a lazy route stays out of every other route's first load. The release's package check builds a two-route app to prove it (#85).
- NativeSelect, `NativeSelect.Option`: the native select in its own module. It imports no listbox or popover code, so use it when only the native form is needed. `Select native` is unchanged and still carries both forms. Exports `NativeSelectProps`; `SelectOptionProps` now lives with it (#85).
- Toolbar, `Toolbar.Separator`: a labelled group of tools that is one tab stop, with arrow keys between the tools, built on React Aria's Toolbar. A nested ConnectedButtonGroup joins the same arrow order, and moving onto a segment never chooses it. A horizontal toolbar wraps when narrow. Exports `ToolbarProps`, `ToolbarSeparatorProps`, `ToolbarOrientation`; classes `kit-toolbar`, `kit-toolbar__separator`; tokens `comp.toolbar.*` (#83).
- Link: `isExternal` opens the link in a new tab (`target="_blank"`, `rel="noopener noreferrer"`) and draws an open-in-new arrow after the text. Visually hidden `newTabLabel` (default "opens in a new tab") ends the accessible name. A caller's `iconEnd` replaces the arrow (#84).
- ChoiceListItem: `marker` draws a leading key, such as "A", in a fixed-width outlined box. It starts the row's name ("A, Stop at the line"); pass `<span aria-hidden>` to keep it silent. Classes `kit-choice-list-item__content`, `__marker`, `__marker-separator`; tokens `comp.choice-list.marker-*` (#81).
- ChoiceList: `emphasizeRight` (default true) briefly fades and scales the right mark when a row turns right, with emphasized-decelerate easing. Marks present on first render don't animate, and reduced motion stops it. Hook `[data-emphasized]`; tokens `comp.choice-list.mark-emphasis-duration`, `-easing` (#82).

## 5.0.0

Additions for consumer-a; nothing is removed or renamed.

Upgrade note: `DataTableProps` gains an optional prop and `IconName` gains `circle`. The contract gate counts a changed declaration as a major. Code only breaks if it switches exhaustively over `IconName`. Otherwise no change is needed.

- StackedMeter: one bar of named segments that add up to a whole, with an optional text line. Segments differ by pattern (`solid`, `hatch`, `dots`, `outline`) as well as tone (`success`, `warning`, `error`, `neutral`, `primary`, `secondary`, `tertiary`). The kit computes the percents from the values by largest remainder, so they sum to 100 and the bar and the line always agree. Negative or non-finite values count as 0. The bar is `role="img"`, named by `label` and described by the line, which is visually hidden when `showLine` is off. `formatLine(share)` formats each part; the default reads "62% done 31". Exports `StackedMeterProps`, `StackedMeterSegment`, `StackedMeterShare`, `StackedMeterTone`, `StackedMeterPattern`; classes `kit-stacked-meter*`; tokens `comp.stacked-meter.*` (#79).
- TileGrid, `TileGrid.Tile`, `TileGrid.Section`: a navigable progress overview of small square tiles, built on React Aria GridList in grid layout. The arrow keys move across sections. Each tile shows a mono number with the caller's state icon at its top end. `current` gives a secondary fill and a solid outline (`aria-current`); `next` gives a dashed primary outline. A tile opens through `onPress` or `href`, and `strip` adds a decorative bottom strip. Tiles are at least the target size (`--kit-sys-target-min`) and grow with text. A tile's `label` must contain its visible number. Exports `TileGridProps`, `TileGridTileProps`, `TileGridSectionProps`; classes `kit-tile-grid*`; hooks `[data-current]`, `[data-next]`; tokens `comp.tile-grid.*` (#71).
- DataTable: `currentRowId` marks the reader's current record with `aria-current="true"`, `[data-current]`, the secondary-container tier and a 4px start-edge bar. Tokens `comp.data-table.current-row-container`, `-label`, `-edge`, `-edge-width` (#80).
- Icons: `circle`, from Material Symbols like the rest, for open states.

## 4.0.0

Additions for consumer-a; nothing is removed or renamed.

Upgrade note: `CardVariant` and `ChipStatus` gain members, and Card's `action` now has its own type, `CardAction`. The contract gate counts a widened type as a changed line, so this is a major. Code only breaks if it switches exhaustively over `CardVariant` or `ChipStatus`, or assigns a Card action to a variable typed `PrimaryAction` that also sets `isSelected`. Otherwise no change is needed.

- Card: variants `secondary`, `tertiary` and `inverse` (container and on-container roles). In an inverse card, links, buttons, icon buttons and the focus ring inside the content switch to the inverse roles (#72).
- Card action (`CardAction`): `isSelected` (buttons only) sets `aria-pressed`, `[data-selected]`, the selected container and a check mark (`kit-card__check`); a card with `isSelected` set keeps room for the mark (`[data-selectable]`). `isDisabled` disables the action and adds `[data-disabled]` with a dashed edge (#76).
- PageSection: `tone` (`'secondary' | 'tertiary'`, type `PageSectionTone`), a band on that container; the title and label take its on-container role; hook `[data-tone]` (#72).
- Chip: status `primary` and `tertiary`, for tags that are not a status (#73).
- ChoiceList, ChoiceListItem: answer rows for a question. Pressing one answers at once; `isDisabled` locks every row (`aria-disabled`, so the rows stay focusable for review). `marks` sets `right`, `wrong` or `selected` per id, shown by fill, weight, a drawn mark and text in the accessible name (`rightLabel`, `wrongLabel`, `selectedLabel`). Exports `ChoiceListProps`, `ChoiceListItemProps`, `ChoiceMark`; tokens `comp.choice-list.*` (#75).
- PressTarget: a pressable for content the caller positions and paints, such as a scene label or a timeline marker. It adds the kit's focus ring, state layer, pressed and disabled states, and the target floor. Named by its children or `aria-label`. Exports `PressTargetProps`, `PressTargetNaming`; tokens `comp.press-target.*` (#74).
- ConnectedButtonGroup: `showLabel` draws the label above the group and names it by `aria-labelledby`; `description` draws a hint under it, tied by `aria-describedby`. Classes `kit-connected-button-group-field*`; tokens `comp.connected-button-group.field-*` and `description*` (#77).
- Disclosure and ExpandableListItem: `triggerRef`, to move focus to the trigger on arrival (#78).

## 3.1.0

New components; additive only.

- ExpandableList, ExpandableListItem: a list whose rows open one at a time (React Aria DisclosureGroup), where the open row holds the screen's primary action. Each row is the disclosure trigger, with `id`, `label`, `overline`, `supporting`, `leading`, `trailing` and `current` like ListItem, and `children` as the panel. Its accessible name is its leading, overline, label, supporting and trailing text in reading order, so its name matches what it shows. A chevron turns as the row opens, and an open row steps up a surface tier. The list takes `expandedKey`, `defaultExpandedKey` and `onExpandedChange(key | null)`. On a narrow container (about 320px at normal text size, 640px at 200%) the figure, text and status stack, so the row never scrolls sideways. Exports `ExpandableListProps`, `ExpandableListItemProps`; classes `kit-expandable-list*`, `kit-expandable-list-item*`, plus List's `kit-list*`; tokens `comp.expandable-list.*` (#14).
- ListFigure: short text for a row's leading slot, such as a time, a date or a short name, in the display face (title-large) with tabular figures. It works in ListItem and ExpandableListItem. Exports `ListFigureProps`; class `kit-list-figure`; tokens `comp.list-figure.*` (#14).
- OneTimeCodeField: one filled field for a short numeric code, with one-time-code autofill and a numeric keyboard. Typed and pasted text keeps only its digits, cut to `length`, so "123-456" fills it. `onComplete(code)` fires once each time the code reaches its length. Exports `OneTimeCodeFieldProps`; class `kit-one-time-code-field`; token `comp.one-time-code-field.tracking` (#22).

## 3.0.1

- List: a row's action takes the row's label colour, so its hover, pressed and focus state layers mix that colour instead of the browser's button colour (black) (#70).

## 3.0.0

A major only because the contract gate counts every changed declaration as breaking: two unions widen and four prop types gain optional props. Nothing is removed or renamed.

**Upgrade note.** Change the pinned tag to `v3.0.0`. No code change is needed unless you switch exhaustively over `IconButtonVariant` (add `filled` and `outlined`) or `BadgeStatus` (add `tertiary`). Every consumer in [CONSUMERS.md](CONSUMERS.md) upgrades the same way.

- IconButton: `filled` (primary fill, on-primary icon, for a screen's one primary action) and `outlined` (an outline-variant edge on no fill, beside text) variants. Tokens `comp.icon-button.filled.*`, `comp.icon-button.outlined.*` (#53).
- Calendar, RangeCalendar, DatePicker, DateRangePicker: `defaultFocusedDay`, the ISO day the calendar opens on while there is no value; the pickers also start typing from it (#55).
- DateRangePicker: `onPartialChange({ start, end })` on every edit, each end an ISO day or `null`, so a half-typed range differs from a cleared one (both `null`). `onChange` keeps reporting only whole ranges or `null`. Exports `PartialDayRange` (#58).
- Badge: a `tertiary` status, the scheme's accent role for a mark that is not a status. Tokens `comp.badge.tertiary-container`, `-tertiary-label` (#60).

## 2.1.0

New components and fixes; additive only.

- DataTable: dense records on React Aria Table, with a `caption` (its accessible name) and `columns` (`key`, `header`, `align`, `numeric`, `truncate`, `sortable`, `render`). It takes caller-controlled sorting (`sortDescriptor`, `onSortChange`; the kit doesn't sort the data), whole-row links (`rowHref`; client routing through the app's React Aria `RouterProvider`), and a `pagination` footer ("1–50 of 1,318" in the locale's numbers) with previous and next buttons. Numeric columns use tabular figures and end alignment. A truncated cell shows its full text on hover and on keyboard focus. The table scrolls sideways inside its own region, so the page never does. Exports `DataTableProps`, `DataTableColumn`, `DataTableAlign`, `DataTableSort`, `DataTablePagination`, `DataTableRange`; classes `kit-data-table*`; tokens `comp.data-table.*` (#64).
- FileDrop: a drop target around page content (React Aria DropZone), with a tonal Button that opens the file picker (FileTrigger) for keyboard and touch. Dropped, pasted and picked files all go through one filter: `accept` (MIME types, wildcards such as `image/*`, extensions such as `.pdf`) and `maxSize`. `onFiles` gets the accepted files and `onReject` gets `{ file, reason: 'type' | 'size' }`. While files are dragged over it, `[data-drop-target]` draws a scrim, a dashed outline and the drop label. Exports `FileDropProps`, `FileDropRejection`, `FileDropRejectionReason`; classes `kit-file-drop*`; tokens `comp.file-drop.*` (#65).
- CodeBlock: code and JSON in mono type, with a copy Button that reads `copiedLabel` for `copiedDuration` ms and announces it politely. It has an optional `language` tag and `highlightLines` (an edge bar as well as a tint). With `wrap` the code wraps; without it, the code scrolls sideways in a named, focusable region. There is no syntax colouring. Exports `CodeBlockProps`, `copiedDuration`; classes `kit-code-block*`; tokens `comp.code-block.*` (#66).
- Banner: a full-width message, a Callout with an optional `closeAction` at the far end after its one action; the app removes it on dismiss. Exports `BannerProps`; classes `kit-banner`, `kit-banner__close`; token `comp.banner.action-gap` (#67).
- RangeCalendar: a range reads as one band across each week row. The band ends halfway into the start and end days and has the house corner at the row ends; days inside keep the heavier figure and the bar. The start day of an unfinished range gets `[data-anchor]` and a dashed ring. Tokens `comp.calendar.range-shape`, `comp.calendar.anchor-outline`, `-anchor-outline-width`, `-anchor-outline-offset` (#56, #57).
- ConnectedButtonGroup: `--kit-comp-connected-button-group-selected-edge-color` (default the outline) draws the selected item's edge, like #51's edge tokens (#54).
- Snackbar: the host is a React Aria top layer, so a modal open behind it never hides it from assistive technology (#61).
- Package: the stylelint presets also ship in the kit, as `ui-kit/stylelint/tokens` and `ui-kit/stylelint/house-shape`, so npm projects get them; `stylelint` 18 or later is an optional peer (#62).

## 2.0.0

A major only because the contract gate counts every changed declaration as breaking: two existing types widen. Nothing is removed or renamed.

**Upgrade note.** Change the pinned tag to `v2.0.0`. No code change is needed unless you switch exhaustively over `IconName` (add the five new names) or build `Destination` objects through a type that must match it exactly. Every consumer in [CONSUMERS.md](CONSUMERS.md) upgrades the same way.

- NavigationBar, NavigationRail: a destination takes an optional `badge: { count?, label }`. The badge sits on the icon's top end corner: the count (999+ above 999) on an `error` fill, or a dot without a count. Its `label` joins the link's accessible name after the destination's, such as "Messages, 4 unread", while the visible label stays the same. `DestinationBadge` is exported; class `kit-navigation__badge` (`[data-dot]` without a count); tokens `comp.navigation.badge-*` (#59).
- Icons: `help`, `lock`, `sync`, `sync_problem` and `warning`, from the same Material Symbols Outlined 400 set (#63).

## 1.2.0

New components (Sheet, Fab, LargeTopAppBar, Tabs, TabLinks, ComboBox, ColorSwatches and the calendar family) and theme options; additive only.

- Theme: `tones` also pins `inverse-surface` and `inverse-on-surface` (from the `inverseNeutral` palette, or the neutral one), `outline` and `outline-variant` (neutral-variant palette), and the status roles `success`, `warning`, `error` with their `on-` and `-container` roles (each from its own status palette). Every role takes a tone per mode and optionally per contrast level; a pinned fill without a pinned text role gets readable text from the same palette (#47, #49, #50).
- Theme: `ui-kit-theme` warns when `outline` is below 3:1 against a surface tier. In 1.x it only warns; a later major fails the build (#49).
- Theme: `floor: { darkest }` raises every role darker than that tone to that tone of its own palette, so nothing paints pure black. `shadow` and `scrim` are exempt, and the 4.5:1 checks run on the result (#48).
- Tokens: `--kit-comp-button-tonal-edge-color` (default `transparent`) and `--kit-comp-chip-selected-edge-color` (default the selected container) draw an edge on tonal buttons and selected chips. Set them on a scope, such as a sheet, dialog or bar, where the fill sits too close to its surface (#51).
- Tokens: `--kit-ref-typeface-brand-width` (default `100%`) sets `font-stretch` on the brand-face roles, through `--kit-sys-typescale-<role>-width` for display, headline and title and a `-width` component token wherever a component uses one. Faces without a width axis ignore it (#52).
- Sheet: a new modal sheet, a bottom sheet on a window under 600px wide and a side sheet at the inline end above it, with the screen behind visible. A header holds the title and an optional `closeAction` (such as an `IconButton` with `slot="close"`), the body scrolls, and an optional `actions` row stays pinned at the bottom with its last action at the far end. Focus is trapped and returns to the trigger; Escape and a press on the scrim close it. It portals into its theme boundary like Dialog and, at 200% text, stays inside the window without sideways scroll. `Sheet.Trigger`, `SheetProps` and `SheetTriggerProps` are exported; classes `kit-sheet*`; tokens `comp.sheet.*` (#19).
- Fab: a new extended floating action button, an icon and a label on a raised `primary-container` fill, 56px tall, with the house corner (never round). `FabProps` is exported; classes `kit-fab`, `kit-fab__icon`, `kit-fab__label`; tokens `comp.fab.*` (#38).
- LargeTopAppBar: a new top app bar with a large title in a band below the bar row, on the surface-container tier like TopAppBar (the collapsed row steps up to surface-container-high). It sticks to the top of its scrolling ancestor; the band scrolls under the row, and then the bar gets `[data-collapsed]`, the row takes its scrolled container colour and shows the small title. Brand bands come from the tokens `comp.top-app-bar.large.*` (container, scrolled container, title, icon, band padding, title type). `TopAppBar` and `TopAppBarProps` are unchanged; `LargeTopAppBarProps` is exported (#26).

- Tabs: `Tabs` with `Tabs.List`, `Tabs.Tab` and `Tabs.Panel` (React Aria Tabs), in M3 `primary` and `secondary` variants. The chosen tab shows an indicator and a bolder label as well as its colour; state layers, visible focus, 48px targets, and the row scrolls sideways when too narrow. `TabLinks` draws the same row as a `nav` of links, each to its own page, with the current one `aria-current="page"`; it routes like NavigationBar (`onNavigate(id)` or the app's React Aria `RouterProvider`). Each tab takes an optional `count` after its label, read as part of its name. Exports `TabsProps`, `TabsVariant`, `TabListProps`, `TabProps`, `TabPanelProps`, `TabLinksProps`, `TabLink`; classes `kit-tabs*`, `kit-tab-links`; hook `[data-variant]`; tokens `comp.tabs.*` (#46).
- ComboBox: `ComboBox` with `ComboBox.Item` (rich children, `textValue`) and `ComboBox.Section` (optional `title`, a divider between sections), on React Aria ComboBox in the filled field with the Select list's look. `allowsCustomValue`, `description` and `error`, the typing hints (`autoCapitalize`, `autoCorrect`, `spellCheck`), `filter` (`contains` or `none` for caller-filtered results), `isLoading` with a spinner and `loadingText`, and `emptyText`; a visually hidden, always-mounted `role="status"` region announces loading and no results. The list portals into the theme boundary. Exports `ComboBoxProps`, `ComboBoxItemProps`, `ComboBoxSectionProps`; classes `kit-combo-box*`; hook `[data-loading]`; tokens `comp.combo-box.*` (#17).
- ColorSwatches: pick one colour from a small set of named square swatches with the house corner, `{ id, label, color, onColor? }` in any CSS colour. Built as a React Aria grid ListBox (the structure of `ColorSwatchPicker`, which cannot take custom-property colours). The chosen swatch shows a check mark and a thicker outline; 48px targets; names for screen readers and in a tooltip on hover and focus. Exports `ColorSwatchesProps`, `Swatch`; classes `kit-color-swatches*`; tokens `comp.color-swatches.*` (#40).

- Calendar family (#18, #29, #36, #37), on React Aria's date components and one shared month view. Days, months, times and ranges are ISO strings (`YYYY-MM-DD`, `YYYY-MM`, `HH:mm`, `{ start, end }`); no React Aria date types enter the contract. Every month view has month paging with named buttons (`previousLabel`, `nextLabel`), full keyboard navigation, a `today` marker (an outline; the platform's today when `today` is left out), day tiles at least the target size, and a polite note line under the grid that shows and announces the focused day's `unavailableReason` and `describeDay`. Chosen days add a heavier figure and a bar to their fill; unavailable days are struck through; disabled days have the dashed edge.
  - `Calendar`: an inline month calendar where people tap days; `onPick(day)` reports each tap and the caller updates `value` (ISO days). `bands` (`{ from, to, strong? }`) draw runs of days, with `[data-band]`, `[data-band-start]`, `[data-band-end]` hooks. `minValue`, `maxValue`, `unavailableReason`, `describeDay`, `firstDayOfWeek`, `isDisabled`, `isReadOnly`.
  - `RangeCalendar`: an inline calendar that picks a start and an end day, both inclusive (`value`, `defaultValue`, `onChange(range)`).
  - `MonthGrid`: a month view with the caller's content per day (`renderDay`), `describeDay` for screen readers, `month`/`defaultMonth`/`onMonthChange`, `selected`/`defaultSelected`/`onSelect`, and an optional hover `preview` on devices that hover (supplementary; Escape hides it; `[data-preview-hidden]`).
  - `DateField` and `TimeField`: filled fields like TextField (label above, supporting and error text, disabled, required), edited part by part. `TimeField` takes `hourCycle` (12 or 24) and `minuteStep` (the minute arrows step by it).
  - `DatePicker` and `DateRangePicker`: the filled field with a calendar popover, portalled into the nearest theme boundary; `unavailableReason`, `minValue`, `maxValue`, `isOpen`/`defaultOpen`/`onOpenChange`, `icon`, `calendarLabel`; the range picker takes `startName` and `endName`.
  - Exported types: `CalendarProps`, `RangeCalendarProps`, `MonthGridProps`, `DateFieldProps`, `DateFieldBaseProps`, `TimeFieldProps`, `DatePickerProps`, `DateRangePickerProps`, `CalendarBand`, `CalendarFirstDay`, `CalendarNaming`, `DayRange`.
  - Tokens `comp.calendar.*` (container, heading, weekday, cell, selected, range, today, band, unavailable, note, popover and segment roles) and `comp.month-grid.*` (cell, outside, selected, today, items and preview). Classes `kit-calendar*`, `kit-month-grid*`, `kit-date-field*`, `kit-time-field*`, `kit-date-picker*`, `kit-date-range-picker`; `ui-kit/css/Calendar.css`, `DateField.css`, `DatePicker.css` and `MonthGrid.css`.
- Dependency: `@internationalized/date` 3.12.4, React Aria's own date library (already installed with React Aria; now declared and pinned so the kit can convert ISO strings).

## 1.1.0

Theme options and accessibility fixes; additive only. The new components planned for 1.1 move to 1.2.

- Theme: `tones` pins brand roles per contrast level too, like surface roles; a level left out keeps the generated pair (#39). A single number per mode still works.
- Theme: `inverseNeutral` sets the palette of `inverse-surface` and `inverse-on-surface`, so snackbars and tooltips can carry a brand tint on a near-grey page (#42).
- RadioGroup: at 200% text the ring's target square grows with it, so the ring keeps space before its label (#45).
- Dialog: at 200% text on a phone the dialog stays inside the window and never scrolls sideways. It cannot grow past its scrim, long words hyphenate or break, and each action fits its width (#44).
- NavigationBar: at 200% text the bar stays inside the window. Each destination takes an equal share that may be narrower than its one-line label, and labels and indicators wrap or shrink within it; targets stay at least 48px (#43).
- Dialog and Menu: an overlay that mounts already open portals straight into its theme boundary. Before, its first render portalled to the body, and React Aria left the app `aria-hidden` (#41).

## 1.0.0

The first stable release. The contract gate marks it major: existing props types widened (IconButton, TextField, TextArea, Button, NavigationRail, Chip) or became unions (`SelectProps`), `spellCheck` took React's type, and every disabled control gained a visual shape cue. Code that renders kit components needs no changes.

- IconButton: a link form. With `href` (and `target`, `rel` and other link props) it renders a link with the same look and tooltip; `IconButtonActionProps` and `IconButtonLinkProps` are exported.
- TextField and TextArea: name a field with `label`, `aria-label` or `aria-labelledby` (one is required). Without `label` no label is drawn inside the field, for labels placed above it on the grid.
- Button: `size` (`default` | `large`), with `ButtonSize` exported and a `[data-size]` hook. `large` is 56px tall with a title-medium label, for the one heavy action on a screen; it keeps the house corner. New tokens `comp.button.large.*` (height, padding, gap, icon size, label type).
- NavigationRail: `header`, content above the destinations (a wordmark or a menu button) on the rail's container and padding, first in focus order and outside the destination list; `NavigationRailProps` is exported; class `kit-navigation__header`.
- TextField and TextArea: `autoCapitalize`, `autoCorrect` and `spellCheck` reach the native control, for code and name entry. They take React's input types (`spellCheck` is a boolean or `'true'`/`'false'`).
- TextField: `prefix`, fixed text before the value inside the field (such as a calling code), which also describes the input; classes `kit-text-field__row` and `kit-text-field__prefix`; tokens `comp.text-field.prefix` and `comp.text-field.prefix-gap`.
- TextField: `trailing`, one IconButton on the trailing edge inside the filled container (such as a show-password toggle with `aria-pressed`). It comes after the input in focus order, keeps its own state layers and never drives the field's focus indicator; the input keeps the rest of the container. Classes `kit-text-field__frame` and `kit-text-field__trailing`.
- Select: `native` mode, a real `<select>` of `Select.Option`s (`value`, `isDisabled`) in the same filled field and chevron, so phones open the platform's own picker; a press anywhere on the field opens it (`showPicker()` where allowed). Named like TextField (`label`, `aria-label` or `aria-labelledby`); `value`, `defaultValue`, `onChange(value)`. The open list uses system canvas colours. Its markup uses kit classes and data hooks only (new: `kit-select__native`, `[data-native]`); the Select story documents a plain-HTML snippet of it for non-React DOM, kept in step by a test. `SelectProps` is now the union of `SelectListProps` (the listbox form, unchanged) and `SelectNativeProps`; `SelectOptionProps` is exported.
- `ui-kit/icons`, a new entry: the path data of twelve Material Symbols that sit beside kit components (check, close, cloud_off, error, event_available, event_busy, mail, place, refresh, sms, star, verified; Outlined, weight 400, Apache-2.0), with `iconPath(name)`, `iconNames`, `iconViewBox` and the `IconName` type. Pass the path to `Icon`'s `glyph`; `Icon` itself stays glyph-agnostic. The package now ships `licenses/material-symbols-LICENSE`, and `NOTICE` and `LICENSES.md` record the source.
- Presets: optional `status` seeds `{ success?, warning?, error? }` (hex or HCT), so a preset can move its status hues away from its brand seeds. Each is generated like today's status roles and checked at 4.5:1 in every mode and contrast; left out, the kit's seeds apply and no token value changes.
- Presets: `tones` also pins the surface roles (`surface`, `surface-dim`, `surface-bright`, `surface-container-lowest` to `-highest`) to tones of the neutral palette per mode and, optionally, per contrast level (`{ "dark": 6 }` or `{ "dark": { "standard": 17, "high": 21 } }`); pinning `surface` also sets `background`. The token build and `ui-kit-theme` now fail when a container tier steps less than 1.03:1 from the page or the tier below it. The shipped presets pass unchanged.
- Chip: `kind="status"`, a non-interactive chip (a `span`, no target row or state layers) that shows a state as an icon and a word in a status role's colours: `status` (`neutral` | `success` | `warning` | `error`, default `neutral`) and `icon`. `StatusChipProps` and `ChipStatus` are exported; `[data-status]` hook; tokens `comp.chip.status-*` (32px tall with a 20px icon).
- Disabled state: every disabled control draws a shape cue beside the muted colour, from the new token `--kit-sys-state-disabled-outline-style` (`dashed`): a dashed border on Button, ConnectedButtonGroup items, Chip, Checkbox, Radio and Switch; a dashed inset outline on IconButton, the filled fields (TextField, TextArea, Select, SearchField), Select and Menu items and the Disclosure trigger; a dashed outline round the Slider rail; a dashed underline on Link. This is an intentional visual change. A disabled outlined Button's edge now takes the disabled label colour.
- Tokens: `--kit-sys-measure-reading` (`65ch`), the maximum inline size of running text. Dimension tokens accept `ch`.
- `ui-kit-theme` ships prebuilt in the kit package (`bin`, `dist/bin/ui-kit-theme.js`): one Node module with its dependencies bundled, reading the installed kit's own `tokens.json`, so `npx ui-kit-theme …` works in npm and pnpm projects without a TypeScript runner. Bundled licences are in `dist/bin/THIRD-PARTY-LICENSES.txt`. The tooling package no longer declares a `ui-kit-theme` bin; `ui-kit-tooling/theme/cli` still exports `themeFile`. `pnpm package-check` now installs the packed kit into an empty npm project and runs the bin with only Node on the path.
- Tooling: the token stylelint preset lets declarations inside `@font-face` name a self-hosted face and its weight range literally. The font check moved from `declaration-property-value-disallowed-list` to the new `kit/font-tokens` rule; every other rule is unchanged.

### Upgrade note

Change the pinned tag from `v0.x` to `v1.0.0`. Run `ui-kit-theme` from the kit package (`npx ui-kit-theme` or `pnpm exec ui-kit-theme`); a project that installed the tooling package only for that bin can drop it. Every 0.6 export, prop, class, token and state hook still works as before; code that passes `label` keeps compiling unchanged. Types that read into `SelectProps` (such as `SelectProps['selectedKey']`) now use `SelectListProps`; exhaustive checks over `ChipProps['kind']` gain `status`. Review screens with disabled controls for the new dashed edge (`--kit-sys-state-disabled-outline-style` sets its line style).

## 0.6.0

Additions only; every 0.5 export, prop, class, token and state hook is unchanged.

- Colour roles: `--kit-sys-color-surface-tint` and the fixed roles
  `--kit-sys-color-{primary,secondary,tertiary}-fixed`, `-fixed-dim`, `on-…-fixed` and
  `on-…-fixed-variant`, in every preset, mode and contrast level.
- Presets: seeds as hex or HCT `{ hue, chroma }`; optional `neutral` and `neutralVariant`
  seeds (a colour or a brand seed's hue at a chroma, shared or per mode); `variant`;
  per-mode `tones` for brand roles; named `accents` with `accent-<name>`, `on-accent-<name>`,
  `accent-<name>-container` and `on-accent-<name>-container` roles and opt-in pinned tones.
  The token build fails when a text pair, accents included, is below 4.5:1.
- `ui-kit/tokens.json`: the base token tree and theme attributes, read by `ui-kit-theme`.
- Every built JS module starts with `"use client"`, so Next.js App Router server components
  can import the kit.
- Button and IconButton stories show `preventFocusOnPress` (already passed through).
- Tooling 0.6.0: `ui-kit-theme <preset.json> -o <theme.css> [--scope <selector>]` writes a
  project's preset as a stand-alone token file; `ui-kit-tooling/stylelint/tokens`, a
  token-only stylelint preset with the `kit/token-prefix` rule and `allowPrefixes`; the
  theme generator, contrast pairs and CSS blocks are importable from `ui-kit-tooling/theme/*`.
- README: preset options, theme scope, server components and the token preset.

## 0.5.0

Additions only; every 0.4 export, prop, class, token and state hook is unchanged.

- Structure: `Divider` (horizontal or vertical, `inset`), `TopAppBar` (a `header` with an
  optional navigation action, the title as the screen's heading, and actions) and
  `BottomAppBar` (a named toolbar of actions with an optional primary action at the end;
  arrow keys move between them; clear of the bottom safe area).
- Feedback: `Callout` (neutral, success, warning, error; optional title, icon and one action;
  `announce` makes it a polite status or an assertive alert; text-style actions take the
  callout's ink), `CircularProgress` (determinate or indeterminate, still under reduced motion)
  and `Tooltip` (plain, on hover and keyboard focus, Escape hides it, describes the control by
  `aria-describedby`).
- Fields: `SearchField` (one filled row, optional search glyph, a visible clear button while
  there is text when `clearIcon` is given, Escape clears, the whole row focuses the text).
- Identity: `Avatar` (initials or a picture on the avatar round shape; hidden unless
  `label`led).
- New component tokens: `comp.divider.*`, `comp.callout.*`, `comp.avatar.*`,
  `comp.circular-progress.*`, `comp.tooltip.*`, `comp.search-field.*`, `comp.top-app-bar.*`,
  `comp.bottom-app-bar.*`.
- Visual baselines default to `~/portfolio/ui-kit-visual-baselines.noindex`.

## 0.4.0

Additions only; every 0.3 export, prop, class, token and state hook is unchanged.

- Fields: `TextArea` (the TextField look, `rows`), `Select` with `Select.Item` (filled field,
  listbox popover, check mark on the chosen option), `Checkbox` (checked, indeterminate,
  invalid), `RadioGroup` with `RadioGroup.Item`, `Switch` (check mark in the handle while on)
  and `Slider` (one value, shown at the label row's end).
- Choices: `ConnectedButtonGroup` with `ConnectedButtonGroup.Item` (single or multiple, check
  mark on chosen segments) and `Chip` (`kind` filter, assist or link).
- Text and status: `Link` (inline, always underlined, `aria-current`), `Badge` (neutral,
  success, warning, error) and `Icon` (sizes any `glyph` the project supplies; hidden unless
  `label`led). The kit ships no icon set: check, dash and chevron marks inside components are
  drawn by CSS from tokens.
- Containers: `Card` (filled, outlined; one optional primary action covering the card, with
  other targets beside it, never nested), `List` and `ListItem` (leading, overline,
  supporting, trailing; actionable as a whole; `current`) and `Disclosure` (heading level,
  summary and lead stay visible).
- Overlays and feedback: `Dialog` (modal or alert dialog, focus trap and restore, close slot,
  `Dialog.Trigger`), `SnackbarHost` and `useSnackbar` (one at a time, one action, 4 to 10
  seconds or persistent, pauses on hover and focus, Escape, focus return) and `Menu` with
  `Menu.Item` and `Menu.Section` (shortcuts, checked items).
- Navigation and progress: `NavigationBar` and `NavigationRail` (current destination, real
  links or `onNavigate` for client routing) and `LinearProgress` (determinate with a stop
  mark, or indeterminate).
- Layout: `Grid` with `Grid.Item` (12 columns from 760px of container width; stacks in DOM
  order below that and under `[data-comfort]`) and `PageSection` (label and title above the
  content, rules between sections).
- Status colour roles `--kit-sys-color-{success,warning}` with `on-`, `-container` and
  `on-…-container` variants, from their own fixed palettes at every contrast level.
- Shared filled-field classes `kit-field`, `kit-field__container`, `kit-field__label`,
  `kit-field__required`, `kit-field__description`, `kit-field__error`, added beside
  TextField's own classes.
- Overlays (Select, Menu, Dialog) portal into the nearest theme boundary, like IconButton's
  tooltip.
- Storybook: a comfort toggle in the toolbar, a Layout section, stories with play functions
  for every component and state, and every component on the Overview page.
- Visual snapshots: `pnpm visual` compares the Overview in light and dark at standard, medium
  and high contrast against reviewed baselines kept outside git; `pnpm visual:update` rewrites
  them.
- Decoupled, opt-in entry points (root entry and `styles.css` behave as before):
  - `ui-kit/core` (the components, no CSS) and `ui-kit/core.css` (structure and states only;
    every visual value from `--kit-sys-*` and `--kit-comp-*` tokens). Its only built-in
    values are three accessibility fallbacks: a 24px target floor, a visible focus ring and
    reduced-motion handling.
  - `ui-kit/presets/m3-expressive.css` and `ui-kit/presets/plain.css`: each preset as a token
    file only, generated with the scheme generator at build time.
  - `ui-kit/css/<Component>.css`: one component's CSS with what it shares, to import only
    what a project uses. Named imports tree-shake (`sideEffects` covers CSS only).
  - `ui-kit/tooling/stylelint/house-shape`: the house-shape rule as an optional stylelint
    plugin, with the house corner as an option (`{ corner: '4px' }`).
- Proofs in the checks: every component renders with core CSS and no tokens and keeps 24px
  targets and visible focus; a test preset with round corners, a serif face and other
  colours restyles the kit as a token file only and passes axe; dependency-cruiser forbids
  core from importing token files, presets, stories or tooling; importing `Button` alone
  bundles no other component.
- Story icons are Material Symbols kept in `src/stories/icons/` (not shipped).
- New components own small props: plain values and callbacks (`onSelectionChange(id)`,
  `onAction(id)`, `onChange(value)`), never React Aria keys, selections or events. The 0.3
  components keep their React Aria-derived types until a major. `ui-kit/headless` still exposes
  React Aria's types on purpose.
- Platform ports (`Clock`, `Scheduler`, `FocusPort`, `ThemeContainerPort`) with browser adapters
  injected only by the public component wrappers; no provider is needed. The snackbar's timing
  rules are pure functions of state and time with golden tests; its durations are validated at
  the edge (a missing or non-finite time takes the default).
- Layer rules in `pnpm boundaries` (ports, adapters, internals, components, entries; one index
  per layer) and an ESLint ban on browser globals outside the adapters.
- `tooling/` is its own package (`ui-kit-tooling`, installed from the tag with
  `&path:/tooling`) with its own dependencies: the house-shape rule (moved from `stylelint/`),
  the theme generator (moved from `tokens/build/schemes.ts`), a zod schema that the token build
  now applies to every token and preset file, the drift counter (now recognising scoped
  `@scope/ui-kit` imports and subpaths, with `--fail` for a non-zero exit) and the contract gate.
- Release: `pnpm package-check` installs the packed kit in an empty folder and imports every
  entry; visual baselines live outside git in `~/dev/ui-kit-visual-baselines.noindex/` and a
  missing one fails the visual run and the release.
- Review fixes: Ctrl/Cmd+A in a multiple-selection `Menu` reports every enabled item (it
  reported none); a snackbar replacement keeps the action element and its focus, and when the
  replacement has no action, focus returns to where it came from and the time runs again. The
  `FocusPort` also covers focus entering and leaving and press-to-focus, and ESLint rejects DOM
  classes as values and DOM queries or focus calls outside the adapters. Menu, Select and
  tooltip gaps are tokens (`--kit-comp-menu-offset`, `--kit-comp-select-menu-offset`,
  `--kit-comp-icon-button-tooltip-offset`). `Link` is at least 24px square; a card's action
  drops the native button border; a vertical `ConnectedButtonGroup` stacks its segments.
  Without tokens, the slider handle, checkbox box and switch track keep a size, so their focus
  rings show; the visual proof now checks the target size and focus ring of every interactive
  kind. The contract records defaults of compound parts (`Dialog.role`, `Grid.Item.span`); the
  token schema checks each value against its `$type`; package-check also installs the tooling
  package alone and runs its CLI.
- Token values: no existing token value changes. New tokens: `--kit-comp-mark-size`,
  `--kit-comp-mark-stroke`, the status colour roles and each new component's `--kit-comp-*`.

## 0.3.1

- Compatibility promise: every release stays backward compatible unless it is a major version,
  0.x included (rules in `AGENTS.md`, "Versioning and compatibility").
- `contract/`: committed snapshot of the public contract: for every code entry in `exports`, the
  exported names and their full resolved types (headless re-exports included) and every emitted
  declaration; `exports` mappings and peer ranges; prop defaults; `data-*` hooks per component
  with their values; `kit-*` classes; presets; token values per selector.
- `contract/history/v0.3.0/`: the v0.3.0 snapshot, extracted from the tag; `pnpm release` adds
  each new release's snapshot there. Each snapshot has a manifest (sha256 and line count per
  file) that the gate verifies.
- `react-aria-components` stays pinned exactly; the pin and, one level deep, the external types
  the kit's props import are part of the contract. A pin change needs a major unless the
  version's CHANGELOG names it on a "Dependency" line.
- `contract/usage.tsx`: a consumer fixture the type check compiles against every export and prop.
- `pnpm contract [--update]`, part of `pnpm check` and `pnpm release`: fails on a stale snapshot,
  a missing or empty history snapshot, a version step too small for the change since it, or a
  changed token value the version's CHANGELOG entry does not name.
- `CONSUMERS.md` lists consumers by neutral id and pinned tag.
- No component, token or CSS changes.

## 0.3.0

- `Button`: filled, tonal, danger (destructive, error role), outlined and text variants; `iconStart` and `iconEnd`; link form
  through `href` (React Aria `Link`); `isPending` keeps the name and focus and blocks presses.
- `IconButton`: standard and tonal variants; required `label` as the accessible name, shown
  as a tooltip on hover and keyboard focus, portalled into the nearest theme boundary so
  scoped tokens apply; pending state.
- `TextField`: filled field with a label above the value, description and error; a required
  field shows an asterisk with a translatable text alternative (`requiredLabel`); a press
  anywhere on the padded container focuses the input.
- Stories for every variant and state, an Overview page, a state-hook matrix per component,
  unit and interaction tests, and axe on every story.
- `ui-kit/headless` re-exports React Aria Components.
- Shape: one house corner token `sys.shape.corner` (4px), `sys.shape.bar` (0) and an
  exhaustive list of named round tokens; the `kit/house-shape` stylelint rule checks the
  aliases, every `border-radius`, and that each round token is used only by its own anatomy.
- Story icons are self-hosted Material Symbols (Apache-2.0, see `NOTICE`).
- `pnpm drift <path> [--legacy file]` counts raw controls, non-kit control imports and
  listed legacy imports in a consumer, from the TypeScript AST.
- `pnpm release` tags a release commit that carries `dist/`; branches never track it.
- A single story for the plain preset.

## 0.2.0

- Token pipeline: Style Dictionary (DTCG) sources in `tokens/`, compiled to
  `--kit-ref-*`, `--kit-sys-*` and `--kit-comp-*` custom properties in `@layer kit`.
- Colour roles from three seeds with Material's color utilities (2025 spec), light and dark at
  standard, medium (default) and high contrast.
- Type roles (display, headline, title, body, label), one 4px house corner plus named round
  tokens, an 8pt space scale, motion with reduced-motion handling, elevation, focus ring,
  target size (`--kit-sys-target-min`, 48px default, 24px floor) and density.
- Presets as token files: `m3-expressive` (default) and `plain`.

## 0.1.0

- Package scaffold: React 19 peer, strict TypeScript, Vite library build (ESM, type
  declarations, one CSS file).
- Storybook with an Overview page, the accessibility addon and a toolbar for preset, mode,
  contrast and density.
- Vitest with Testing Library, ESLint, stylelint (no literal colours, sizes or radii outside
  token sources) and a `check` script.
