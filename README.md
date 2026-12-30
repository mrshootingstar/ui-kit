# UI kit

A themeable React component kit built on React Aria Components, with a Storybook showcase.
Projects keep their own look and feel through layered tokens, CSS custom properties and
cascade layers. See [AGENTS.md](AGENTS.md) for goals, rules and the roadmap.

## Components

| Group | Components |
| --- | --- |
| Actions | `Button` (filled, tonal, danger, outlined, text; icons; link form; pending), `IconButton` (standard, tonal; label shown as a tooltip), `ConnectedButtonGroup` (single or multiple), `Chip` (filter, assist, link; `status` for a non-interactive state), `Fab` (extended: icon and label), `Toolbar` (one tab stop, arrow keys between tools), `FileDrop` (a page region that takes dropped, pasted or picked files), `FileButton` (a button that opens the file picker with `FileDrop`'s type and size rules, no drop region) |
| Fields | `CheckboxGroup` (several choices under one label, as `RadioGroup`), `TextField` (prefix, trailing action), `TextArea`, `Select` (listbox, or `native` for the platform picker), `ComboBox` (suggestions, sections, custom values, async), `ColorSwatches`, `Checkbox`, `RadioGroup`, `ChoiceTileGroup` (one-tap single choice as a grid of icon tiles, two or three columns by container width; a tile that reveals more, such as "Other" opening a text field, sets `isExpanded` and `controls`), `Switch`, `Slider` |
| Dates and times | `Calendar`, `RangeCalendar`, `MonthGrid`, `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `DateTimePicker` (a day and a time to the minute; a `display` variant shows the moment as a large figure, with a compact bar option), `DayMarks` (a day's items inside a `MonthGrid` cell) |
| Text and status | `Link` (`isExternal` for a new-tab link), `Badge` (neutral, success, warning, error), `Icon` (sizes your own glyph; `ui-kit/icons` adds a few Material Symbols paths), `LinearProgress` (determinate, indeterminate; `flow` for an answer being written), `Steps` (a compact track of done, current and later checkpoints), `Timeline` (a vertical sequence rail whose nodes hold fields), `ChipGroup` (a wrapping row of chips that folds a long set behind "+N more"), `EventCalendar` (week columns, a week strip or a month grid of dated entries the app feeds), `Agenda` (a day-grouped list of the same entries on a spine, loading at both ends) |
| Charts | `LineChart` and `BarChart` (1 to 3 series over days or numbers: HTML axes that grow with the text, a readout row for the latest or hovered reading, a dash or pattern and a marker shape per series, and the values as a table behind a native disclosure), `HeatGrid` (a weekday by hour style table with a visible value in every cell and five steps of one hue). All three render complete markup without script. |
| Containers | `PhoneFrame` (an iPhone or Android around a screen laid out in real sizes, with its safe areas as custom properties), `Card` (filled, outlined; optional primary action, or an empty "add" slot that becomes an included card with a remove badge), `List` and `ListItem`, `Disclosure`, `SelectableList` (rows chosen by their own checkbox and opened in place, several at once; the checkbox, the open control and the row's own buttons are separate targets, never nested) |
| Overlays and feedback | `Dialog` (dialog, alert dialog), `Sheet` (bottom sheet on phones, side sheet on wider windows), `SnackbarHost` and `useSnackbar`, `Menu` |
| Navigation | `NavigationBar`, `NavigationRail` (an optional footer destination, or a footer menu such as the account), `TopAppBar`, `LargeTopAppBar` (large title, collapses on scroll), `Tabs` (panels), `TabLinks` (a tab row of page links), `TileGrid` (a grid of small tiles for an overview of many items, in sections), `MediaGrid` (picture and video thumbnails, with optional multi-select in choosing order) |
| Layout | `Grid` (4, 8 or 12 columns by the grid's width in rem, as Material's window classes, so large text collapses columns; spans per class, row spans on medium and wide grids; `as="ul"`/`"ol"` for a list), `PageSection` |

Collection parts hang off their parent: `Select.Item`, `Select.Option` (native mode), `RadioGroup.Item`, `ChoiceTileGroup.Tile`,
`ConnectedButtonGroup.Item`, `Menu.Item`, `Menu.Section`, `ComboBox.Item`, `ComboBox.Section`, `Tabs.List`, `Tabs.Tab`, `Tabs.Panel`, `TileGrid.Tile`, `TileGrid.Section`, `Grid.Item`, `Dialog.Trigger`, `Sheet.Trigger`, `Toolbar.Separator`, `SelectableList.Item`, `SelectableList.Summary`, `SelectableList.Panel`. Each
component's story lists its props, classes, state hooks and custom properties. The unstyled
React Aria Components are re-exported from `ui-kit/headless`; that entry deliberately exposes
React Aria's own types, so keep them out of your domain contracts.

Components added in 0.4 own small props (plain values and callbacks such as
`onSelectionChange(id)`, never React Aria keys or events). The 0.3 components keep their React
Aria-derived prop types until a major release.

## Architecture

| Layer | Folder | May import |
| --- | --- | --- |
| Ports (contracts) | `src/ports` | nothing from the kit |
| Browser adapters | `src/adapters` | ports |
| Internals | `src/internal` | ports (platform access arrives as arguments) |
| Components | `src/components/<Name>` | internals, ports, other components, and adapters only in the public `<Name>.tsx` |
| Entries | `src/index.ts`, `src/core.ts`, `src/headless.ts`, `src/icons.ts` | components (`icons` is path data only) |

Each layer is reached through its `index.ts`. Time, timers, focus and theme-container lookup
are ports (`Clock`, `Scheduler`, `FocusPort`, `PickerPort`, `ThemeContainerPort`); the public component
wrappers inject the browser adapters, and tests inject fakes. No kit-wide provider is needed.
dependency-cruiser (`pnpm boundaries`) enforces the directions and entry points, and ESLint bans
browser globals, DOM classes used as values and DOM queries or focus calls outside
`src/adapters`, with no exception lists. Rules such as the snackbar's
timing are pure functions of state and time with golden tests.

## Install from a git tag

```sh
pnpm add "github:<owner>/ui-kit#v1.0.0"
```

The repo is public, so installs need no token, including CI and hosted builds.

Pin the exact tag. React 19 is a peer dependency; React Aria Components comes with the kit.
The tag must contain the built `dist/` folder (see "Release" below). Add your project to
[CONSUMERS.md](CONSUMERS.md) by a neutral id.

## Versioning and compatibility

Every release is backward compatible unless it is a major version, 0.x included: a patch only
fixes, a minor only adds, and anything that removes or changes the public contract (exports and
their types, `--kit-*` properties, `data-*` hooks, `kit-*` classes, presets, theme attributes,
entry points, peer ranges) waits for a major with an upgrade note. Deprecations warn in
development one minor ahead. The full rules are in [AGENTS.md](AGENTS.md#versioning-and-compatibility).

The contract is committed under `contract/` (declarations, entry mappings, defaults, hooks,
classes, presets and token values), with a consumer fixture, `contract/usage.tsx`, that the type
check compiles. `pnpm contract` (part of `pnpm check` and `pnpm release`) fails when the snapshot
is stale, when `contract/history/` has no released snapshot to compare with, when the version step is too small for
the change, or when a changed token value is not named in the version's CHANGELOG entry.

Additions arrive in minors: new optional props or members on a kit type, and new members of a
kit union (such as a new Button variant, or a new icon in `IconName` and `iconNames`). So code that enumerates props or union members
exhaustively, such as `Record<keyof ButtonProps, …>`, a `satisfies` object listing every prop, or
an exhaustive `switch` over `ButtonVariant`, is outside the compatibility promise and may stop
compiling after a minor; give such a switch a `default` branch. Removals, narrowed types, new
required props and changed callbacks wait for a major.

## Import order

Import the kit CSS first, then your project's token overrides, then your own CSS:

```ts
import 'ui-kit/styles.css'; // everything in @layer kit
import './theme/tokens.css'; // your overrides, unlayered or in a later layer
import { Button, IconButton, TextField } from 'ui-kit';
```

All kit CSS sits in `@layer kit`, so any unlayered project rule wins without `!important`.

### Unopinionated path

`styles.css` is core CSS plus the default tokens. For full control, take the parts:

```ts
import 'ui-kit/core.css'; // structure and states only, no look
import 'ui-kit/presets/plain.css'; // or m3-expressive.css, or your own token file
import { Button } from 'ui-kit/core'; // the components, no CSS
```

- `ui-kit/core.css` reads every visual value from `--kit-sys-*` and `--kit-comp-*` tokens.
  Its only built-in values are three accessibility fallbacks, used where no token file
  supplies a value: a 24px target floor, a 2px focus ring, and stopping kit animations and
  transitions when reduced motion is requested.
- A preset is a token file only; override it, or write your own with the same names.
- `ui-kit/css/<Component>.css` (for example `ui-kit/css/Button.css`) holds one component's
  CSS and what it shares, for projects that import only what they use. Named imports
  tree-shake: importing `Button` alone bundles no other component.
- Each preset also ships split, so a page that renders a few components loads only their
  tokens. `ui-kit/presets/<preset>/system.css` holds every `--kit-ref-*` and `--kit-sys-*`
  token with the scheme, contrast, density and reduced-motion blocks; every page needs it.
  `ui-kit/presets/<preset>/<Component>.css` holds that component's `--kit-comp-*` defaults,
  including those of the parts it renders (Calendar's file carries the field and icon-button
  tokens it uses). The files are generated from the all-in-one preset, which stays as it is;
  together they declare the same tokens under the same selectors. Importing a component's
  token file twice through two components is harmless.

  ```ts
  import 'ui-kit/css/Button.css';
  import 'ui-kit/css/Switch.css';
  import 'ui-kit/presets/m3-expressive/system.css';
  import 'ui-kit/presets/m3-expressive/Button.css';
  import 'ui-kit/presets/m3-expressive/Switch.css';
  ```
- Icons are always `ReactNode` props; bring any icon set. `ui-kit/icons` holds the path data of
  a few Material Symbols that sit beside kit components (arrow_back, arrow_forward, bar_chart,
  check, chevron_right, circle, close, cloud_off, error, event_available, event_busy, expand_less,
  expand_more, globe, graphic_eq, help, lock, mail, menu_book, pause, person, place, play_arrow, question_mark, redo, refresh,
  search, sms, star, sync, sync_problem, today, undo, verified, warning, plus info, trending_up, trending_down,
  download, table_chart, more_vert, notifications, format_bold, format_underlined, format_h1, format_list_bulleted, link, drag_indicator, remove, zoom_in and zoom_out; Apache-2.0, see LICENSES.md). Import each glyph by name, as
  `icon` and its name in camel case (`iconVerified`, `iconMoreVert`, `iconFormatH1`); your bundler then
  keeps only the glyphs you import:

  ```tsx
  import { Icon } from 'ui-kit';
  import { iconVerified, iconViewBox } from 'ui-kit/icons';

  <Icon label="Verified" glyph={<svg viewBox={iconViewBox} fill="currentColor"><path d={iconVerified} /></svg>} />;
  ```

  For a name known only at run time, the typed lookup `iconPath(name)` (with `IconName` and
  `iconNames`) still works, but it brings every glyph into your bundle:

  ```tsx
  import { iconPath, type IconName } from 'ui-kit/icons';

  <path d={iconPath(item.icon satisfies IconName)} />;
  ```
- Navigation takes plain `href`s and an optional `onNavigate`; no router is required.

## Theming

Tokens come in three layers, compiled to CSS custom properties:

| Layer | Prefix | Holds |
| --- | --- | --- |
| Reference | `--kit-ref-*` | raw values: typefaces, weights, space scale, corner sizes, durations |
| System | `--kit-sys-*` | roles: colour roles, type roles, shape, space, motion, elevation, focus, target, density, reading measure |
| Component | `--kit-comp-*` | per-component properties, listed in each component's story |

Attributes on any element pick the scheme for its subtree:

| Attribute | Values | Default |
| --- | --- | --- |
| `data-theme` | `m3-expressive`, `plain` | `m3-expressive` |
| `data-mode` | `light`, `dark` | `light` |
| `data-contrast` | `standard`, `medium`, `high` | `medium` |
| `data-density` | `default`, `compact`, `dense` | `default` |

A boundary element that changes the colour scheme carries all of `data-theme`, `data-mode`
and `data-contrast` that should differ from the defaults; a missing one means its default.

Each preset ships whole (`ui-kit/presets/<preset>.css`) and split into a system layer plus one
token file per component (`ui-kit/presets/<preset>/system.css`,
`ui-kit/presets/<preset>/<Component>.css`), so a page can load only the tokens of what it
renders; see [Unopinionated path](#unopinionated-path).

### Seeds

Colour schemes are generated with Material's color utilities from three seeds (primary,
secondary, tertiary), each with its own tonal palette, in light and dark at standard, medium
and high contrast. The simplest way for a project to use its own seeds is to override the
system colour roles it needs:

```css
:root,
[data-mode],
[data-contrast] {
  --kit-sys-color-primary: <your colour>;
}
```

To generate every role from your own seeds, write a preset file in your project and run
`ui-kit-theme` on it; import the result after `ui-kit/core.css`. The bin ships prebuilt in the
kit package (plain Node, no TypeScript runner), so it runs from npm and pnpm projects alike and
always matches the installed kit's tokens:

```sh
npx ui-kit-theme theme.preset.json -o src/theme.css   # or: pnpm exec ui-kit-theme …
```

```json
{
  "seeds": { "primary": "#3f5f90", "secondary": "#6b5f3a", "tertiary": { "hue": 195, "chroma": 28 } },
  "neutral": { "seed": "secondary", "chroma": 4 },
  "neutralVariant": { "light": { "hue": 130, "chroma": 5 }, "dark": "#262a3a" },
  "variant": "vibrant",
  "tones": { "primary-container": { "light": 90, "dark": 30 } },
  "accents": { "water": "#4a7398", "mark": { "seed": { "hue": 166, "chroma": 70 }, "ink": { "light": 38, "dark": 65 } } },
  "status": { "warning": { "hue": 60, "chroma": 60 } },
  "tokens": { "ref": { "typeface": { "brand": { "$type": "fontFamily", "$value": "Your Display Face, serif" } } } }
}
```

Only `seeds` is required; every other key is opt-in and leaving it out keeps the default:

- **Seeds** are six-digit hex colours or an HCT `{ hue, chroma }`.
- **`neutral` and `neutralVariant`** set the surface and outline palettes: a colour, or a brand
  seed's hue at a given chroma (`{ "seed": "secondary", "chroma": 4 }`), shared or per mode.
- **`inverseNeutral`** sets the palette of `inverse-surface` and `inverse-on-surface`
  (snackbars, tooltips), in the same shape as `neutral`, shared or per mode, so a warm
  near-grey page can still have a tinted inverse surface: `{ "seed": "primary", "chroma": 12 }`.
  Left out, they come from the neutral palette. `inverse-primary` is unchanged, and the
  4.5:1 checks still apply.
- **`variant`** picks Material's scheme variant (`tonalSpot` by default, `vibrant`,
  `expressive`, `neutral`, `fidelity`, `content`, `monochrome`, `rainbow`, `fruitSalad`).
- **`tones`** pins a brand role (primary, secondary or tertiary and their `on-` and
  `-container` roles) to a tone of its own palette per mode, and optionally per contrast
  level: `"secondary-container": { "light": { "standard": 95, "medium": 95 } }` keeps the
  generated tone at high contrast. It also pins the surface roles
  (`surface`, `surface-dim`, `surface-bright` and the five `surface-container` tiers) to a
  tone of the neutral palette per mode, and optionally per contrast level, so cards and bars
  stand clear of the page: `"surface-container": { "dark": { "standard": 17, "high": 21 } }`
  (a mode or level left out keeps the generated tone). The build fails when a container tier
  steps less than 1.03:1 from the page or the tier below it.
- **`tones`** also takes `inverse-surface` and `inverse-on-surface`, `outline` and
  `outline-variant`, and the status roles (`success`, `warning`, `error`, their `on-` and
  `-container` roles), in the same per-mode and per-contrast shape; each is read from its own
  palette, and a pinned fill gets readable text unless its text role is pinned too. The tool
  warns when `outline` is below 3:1 on a surface tier.
- **`floor`** (`{ "darkest": 4 }`) keeps every role at or above that tone, so nothing paints
  pure black; `shadow` and `scrim` are exempt.
- **`status`** moves the status hues away from the brand seeds: `{ "success"?, "warning"?,
  "error"? }`, each a hex or HCT seed. Each is laid out like a primary palette and checked at
  4.5:1 in every mode and contrast; one left out keeps the kit's own.
- **`accents`** adds named colours outside the brand and status roles, for marks, tags and
  categories: `--kit-sys-color-accent-<name>`, `on-accent-<name>`, `accent-<name>-container`
  and `on-accent-<name>-container`. An accent is a seed, or `{ seed, ink?, container? }` with
  tones pinned per mode.

The tool fails, naming the pair, mode and contrast, when any text pair is below 4.5:1, every
accent ink on every surface tier included. Every scheme also carries `surface-tint` and the
fixed roles (`primary-fixed`, `primary-fixed-dim`, `on-primary-fixed`,
`on-primary-fixed-variant`, and the same for secondary and tertiary).

### Theme scope

Component tokens alias system tokens (for example a filled button's container reads
`--kit-sys-color-primary`). An alias resolves where it is declared, so it picks up new system
values only on `:root` and on elements that carry `data-theme`, `data-mode`, `data-contrast`
or `data-density`. A subtree with its own colours must carry one of those attributes, or its
kit components keep the colours resolved above it. Don't reuse these attribute names for
anything else: their values belong to the kit.

If your schemes live on an element of your own, generate the token file with
`--scope '<selector>'`; its aliases then resolve on that selector too:

```sh
ui-kit-theme theme.preset.json -o src/theme.css --scope '[data-app-scheme]'
```

### Server components

Every built module starts with `"use client"`, so a Next.js App Router server component can
import the kit directly; the components render as client components.

### Pages that run no script

`TopAppBar` and `TabLinks` render complete markup with `renderToStaticMarkup` and need no
hydration: real links, `aria-current="page"` on the current tab, badges in the link's name, and
a tab row that scrolls sideways natively (the scroll buttons and edge fades only appear with
script). Tests in the kit hold this across releases.

Such a page can't set `data-mode` from the system setting. Generate its theme with
`--system-mode`, and wherever no `data-mode` is set the dark roles apply under
`@media (prefers-color-scheme: dark)`; an explicit `data-mode` still wins:

```sh
ui-kit-theme theme.preset.json -o src/theme.css --system-mode
```

The same file serves pages with script: they set `data-mode` as usual, or leave it out to follow
the system.

### Shape

One house corner, `--kit-sys-shape-corner` (4px), on every component; `--kit-sys-shape-bar`
(0) on bars; full rounding only through the named round tokens
`--kit-sys-shape-round-{radio,avatar,switch,progress-dot,step-marker}`. Component shape
tokens (`--kit-comp-*-shape`) must alias one of these, a round token only from its own
anatomy (`--kit-comp-…-radio-shape` may use the radio token, nothing else may), and
`border-radius` in kit CSS must use a component shape token; the `kit/house-shape` stylelint
rule enforces all three. One exception: a card laid out as a large content tile may take the
tile corner, `--kit-comp-card-shape: var(--kit-sys-shape-tile)` (12px); controls inside it keep
the house corner, and no other shape token may use it. The corner values live in the token
files, not in core.

**Square fields.** Every filled field (`TextField`, `TextArea`, `SearchField`, the `Select` and
`ComboBox` trigger and their menus, and the date and time fields) takes its corner from
`--kit-sys-shape-field`, which defaults to `var(--kit-sys-shape-corner)`. Set it to the bar for
square fields; buttons, chips and cards keep the house corner. The field shape tokens
(`--kit-comp-text-field-shape`, `--kit-comp-search-field-shape`, `--kit-comp-select-menu-shape`)
alias it, and `kit/house-shape` allows only the corner or the bar on it, and it only on those
tokens. The focus ring, active indicator and error indicator follow the corner, so they stay
whole at 0. It is an alias, so set it wherever the kit resolves aliases (see Theme scope):

```css
:root, [data-theme], [data-mode], [data-contrast], [data-density] {
  --kit-sys-shape-field: var(--kit-sys-shape-bar);
}
```

or in a preset file for `ui-kit-theme` (see Seeds): `"tokens": { "sys": { "shape": { "field":
{ "$type": "dimension", "$value": "{sys.shape.bar}" } } } }`.

The rule is optional tooling for projects that want the same discipline (it needs `stylelint`
in the project and is never loaded at runtime). See "Tooling" below for installing it:

```js
// stylelint.config.js
export default {
  plugins: ['ui-kit-tooling/stylelint/house-shape'],
  rules: { 'kit/house-shape': [true, { corner: '4px', tile: '12px' }] },
};
```

### Fonts

The kit ships no font files. Self-host your fonts (record their licences), then point the
reference typefaces at them:

```css
:root {
  --kit-ref-typeface-brand: 'Your Display Face', system-ui, sans-serif; /* display, headline, title */
  --kit-ref-typeface-plain: 'Your Body Face', system-ui, sans-serif; /* body, label */
  --kit-ref-typeface-mono: 'Your Mono Face', ui-monospace, monospace;
}
```

### Type roles

The fifteen Material 3 Expressive type roles, at the default 16px root size (all sizes are in
rem, so they follow the reader's text size). Each role has five tokens,
`--kit-sys-typescale-<role>-font`, `-size`, `-line-height` (the leading), `-weight` and
`-tracking`; the brand-face roles (display, headline, title) add `-width`. Weights read
`--kit-ref-weight-regular` and `--kit-ref-weight-medium`; a preset may change them (the plain
preset's medium is 600). A unit test keeps this table equal to `tokens/sys.json`.

| Role | Size | Leading | Weight | Face | Tokens |
| --- | --- | --- | --- | --- | --- |
| `display-large` | 57px | 64px | regular (400) | brand | `--kit-sys-typescale-display-large-*` |
| `display-medium` | 45px | 52px | regular (400) | brand | `--kit-sys-typescale-display-medium-*` |
| `display-small` | 36px | 44px | regular (400) | brand | `--kit-sys-typescale-display-small-*` |
| `headline-large` | 32px | 40px | regular (400) | brand | `--kit-sys-typescale-headline-large-*` |
| `headline-medium` | 28px | 36px | regular (400) | brand | `--kit-sys-typescale-headline-medium-*` |
| `headline-small` | 24px | 32px | regular (400) | brand | `--kit-sys-typescale-headline-small-*` |
| `title-large` | 22px | 28px | regular (400) | brand | `--kit-sys-typescale-title-large-*` |
| `title-medium` | 16px | 24px | medium (500) | brand | `--kit-sys-typescale-title-medium-*` |
| `title-small` | 14px | 20px | medium (500) | brand | `--kit-sys-typescale-title-small-*` |
| `body-large` | 16px | 24px | regular (400) | plain | `--kit-sys-typescale-body-large-*` |
| `body-medium` | 14px | 20px | regular (400) | plain | `--kit-sys-typescale-body-medium-*` |
| `body-small` | 12px | 16px | regular (400) | plain | `--kit-sys-typescale-body-small-*` |
| `label-large` | 14px | 20px | medium (500) | plain | `--kit-sys-typescale-label-large-*` |
| `label-medium` | 12px | 16px | medium (500) | plain | `--kit-sys-typescale-label-medium-*` |
| `label-small` | 11px | 16px | medium (500) | plain | `--kit-sys-typescale-label-small-*` |

**Emphasized variants.** The kit has no separate emphasized tokens. An emphasized role keeps its
role's size, leading, tracking and face and takes the next weight up: a regular role
`--kit-ref-weight-medium`, a medium role `--kit-ref-weight-bold`.

```css
.figure {
  font: var(--kit-sys-typescale-headline-small-size) / var(--kit-sys-typescale-headline-small-line-height) var(--kit-sys-typescale-headline-small-font);
  font-weight: var(--kit-ref-weight-medium); /* headline-small, emphasized */
}
```

### Spacing

The space tokens are steps of an 8px grid with 4px half steps, in rem, so at the default 16px
root size `--kit-sys-space-050`, `-100`, `-200` and `-300` are exactly 4, 8, 16 and 24px (and
grow with the reader's text size). Use the `--kit-sys-space-*` tokens; the `--kit-ref-space-*`
values behind them are for presets. A unit test keeps this table equal to the tokens.

| Token | rem | px at 16px | Use it for |
| --- | --- | --- | --- |
| `--kit-sys-space-0` | 0 | 0 | no gap |
| `--kit-sys-space-050` | 0.25rem | 4px | label to its object (a label above its field, a caption under a figure) |
| `--kit-sys-space-100` | 0.5rem | 8px | between tap targets and inside buttons |
| `--kit-sys-space-150` | 0.75rem | 12px | between items inside one group, when 8px is too tight and 16px too loose |
| `--kit-sys-space-200` | 1rem | 16px | between rows (the least gap between two rows), and the inset of list rows and cards |
| `--kit-sys-space-300` | 1.5rem | 24px | between sections (the page-section gap) |
| `--kit-sys-space-400` | 2rem | 32px | larger layout gaps |
| `--kit-sys-space-500` | 2.5rem | 40px | larger layout gaps |
| `--kit-sys-space-600` | 3rem | 48px | larger layout gaps |
| `--kit-sys-space-800` | 4rem | 64px | larger layout gaps |

### Content inset

Text in a `Card` or a `ListItem` starts one documented inset from the item's start edge, so a
layout test can allow exactly that offset and nothing else:

| Token | Offset from | Default |
| --- | --- | --- |
| `--kit-comp-card-content-inset` | the card's outer start edge (its edge, padding and density together) | `calc(var(--kit-comp-card-outline-width) + var(--kit-comp-card-padding) + var(--kit-sys-density-scale) * var(--kit-sys-density-step))`, 17px at the default density |
| `--kit-comp-list-item-content-inset` | the row's start edge, to its leading part or, without one, its text | `var(--kit-comp-list-padding-inline)`, 16px |

Each card and each row computes its inset on its own element from the padding tokens it sees, and
its start padding reads it, so the token is the offset, not a copy of it. Read it on the element
(`getComputedStyle(card).getPropertyValue('--kit-comp-card-content-inset')`, a `calc()` that a
probe's `inline-size: var(…)` turns into px). Change it by setting the padding tokens
(`--kit-comp-card-padding`, `--kit-comp-list-padding-inline`) anywhere, on a theme boundary or any
page subtree; a value set on the inset token itself is replaced on each card and row. An included
card (`include`) draws a 1px thicker edge, which puts its content 1px further in.

### Target size and density

`--kit-sys-target-min` (default `48px`) sets the minimum size of every interactive target;
the kit never lets a target fall below `--kit-sys-target-floor` (`24px`). Raise it for a
comfort mode on any scope:

```css
[data-comfort] {
  --kit-sys-target-min: 64px;
}
```

`data-density` changes padding only (`--kit-sys-density-scale` times
`--kit-sys-density-step`); it never shrinks a target below `--kit-sys-target-min`.

### Reading measure

`--kit-sys-measure-reading` (default `65ch`) is the maximum inline size of running text. Cap
text columns with it so lines stay readable on wide screens; the grid still places the column:

```css
.article-body {
  max-inline-size: var(--kit-sys-measure-reading);
}
```

### Styling hooks

Every component takes `className`, merged with its stable `kit-*` classes. Style states
through React Aria's `data-*` attributes (`[data-hovered]`, `[data-pressed]`,
`[data-focus-visible]`, `[data-disabled]`, `[data-pending]`, `[data-invalid]`) and
`[data-variant]`, never through internal DOM structure.

Disabled controls differ from enabled ones by more than colour: each draws its edge (border,
outline or underline) in `--kit-sys-state-disabled-outline-style` (default `dashed`). Set it to
`solid` or `dotted` on any scope to change the cue.

### Status colours

`Badge` and any status UI use their own roles, apart from the three brand seeds:
`--kit-sys-color-success`, `--kit-sys-color-warning` and `--kit-sys-color-error`, each with
`on-`, `-container` and `on-…-container` variants, generated at every mode and contrast level.
A preset can move their hues with `status` (see Seeds).

### Overlays

`Select`, `Menu`, `Dialog`, `Sheet` and IconButton's tooltip portal into the nearest ancestor with
`data-theme`, `data-mode`, `data-contrast` or `data-density`, so a scoped theme reaches them.

### Routing

`Button`, `Link`, `Chip` and `Card` or `ListItem` actions with `href` are React Aria links.
Wrap the app in React Aria's `RouterProvider` (from `ui-kit/headless`) for client-side
routing; `NavigationBar` and `NavigationRail` also take `onNavigate(id)`. Modified clicks
keep the browser's own behaviour.

### Comfort

`Grid` stacks every item in DOM order under any `[data-comfort]` ancestor. Raise
`--kit-sys-target-min` and the root font size on the same attribute for bigger targets and
text (see Target size and density).

## Adoption drift

`pnpm drift <path> [--legacy names.txt]` parses a consumer's source with the TypeScript
compiler (comments and strings never count) and prints one number per category plus a total:

- raw `<button>`, `<input>`, `<select>` and `<textarea>` tags, in JSX or `createElement`;
- `non-kit-control-imports`: control components (Button, TextField, Select…, or names ending
  in them, such as `M3Button`) imported from anywhere but `ui-kit`;
- `legacy-imports`: names from the `--legacy` file (one per line, `#` comments), such as the
  project's own `Dialog` or `Disclosure`, matched by exact name or suffix.

Track it down to zero.

## Development

Node 22 and pnpm.

| Script | Does |
| --- | --- |
| `pnpm tokens` | regenerates `src/tokens/tokens.css` from `tokens/` |
| `pnpm storybook` | runs the showcase |
| `pnpm boundaries` | dependency-cruiser layer rules, no exception lists |
| `pnpm contract [--update]` | checks (or rewrites) the committed public contract and the version step |
| `pnpm check` | lint, boundaries, type check, contract and tests; the gate, run once per release (no hosted CI) |
| `pnpm build` | tokens, library build (ESM, CSS) and type declarations into `dist/` |
| `pnpm build-storybook` | static showcase into `storybook-static/` |
| `pnpm visual` | Overview snapshots (light and dark, three contrast levels) and the token proofs, against the external baselines |
| `pnpm visual:update` | rewrites the snapshot baselines after an intended visual change |
| `pnpm drift <path> [--legacy file] [--fail]` | counts raw controls and non-kit control imports in a consumer |
| `pnpm package-check` | packs the kit, installs it in an empty folder and imports every entry (after `pnpm build`); does the same for the tooling package and runs its drift CLI |
| `pnpm release` | checks, builds and tags a release commit that carries `dist/` |

## Visual snapshots

`pnpm build-storybook && pnpm visual` serves `storybook-static/` and screenshots the
Overview story in light and dark at standard, medium and high contrast with Playwright
(Chromium, reduced motion). Approved baselines are images, so they live outside git in
one durable folder that every checkout and worktree shares,
`~/portfolio/ui-kit-visual-baselines.noindex/` (set `UI_KIT_BASELINES` to move them). A missing baseline fails the run, and so does a release. After a reviewed visual
change (look at the new screenshots in light and dark), run `pnpm visual:update`. Failure
diffs land in `test-results.noindex/`.

The same run checks two proofs in the browser: the Proofs/Without tokens story (every
component with every token reset) keeps every rendered target at least 24px square and a
visible focus ring, and the Proofs/Round serif preset story (a test token file,
`tokens/test-presets/round-serif.json`, never shipped) has round corners and a serif face and
passes axe, colour contrast included.

## Tooling

Optional development tools live in `tooling/`, a package of its own with its own
dependencies; nothing in the kit's runtime imports it. Install it from the same tag:

```sh
pnpm add -D "github:<owner>/ui-kit#v1.0.0&path:/tooling"
```

| Tool | Import or command |
| --- | --- |
| House-shape stylelint rule; also ships in the kit package | `ui-kit/stylelint/house-shape` or `ui-kit-tooling/stylelint/house-shape` |
| Theme generator (three seeds to every colour role, light and dark, three contrast levels) | `ui-kit-tooling/theme/schemes` (`generateScheme`) |
| Token and preset schema (zod; the kit's token build uses the same one) | `ui-kit-tooling/theme/schema` |
| Drift counter | `ui-kit-drift <path> [--legacy names.txt] [--fail]` |
| Theme file from a preset (see Seeds); ships in the kit package itself | `ui-kit-theme <preset.json> -o <theme.css> [--scope <selector>] [--system-mode]` |
| Token-only stylelint preset; also ships in the kit package | `ui-kit/stylelint/tokens` or `ui-kit-tooling/stylelint/tokens` |

The two stylelint entries ship in the kit package itself, so npm projects, which can't install
the `tooling/` subfolder, get them with the kit: `extends: ['ui-kit/stylelint/tokens']` and
`plugins: ['ui-kit/stylelint/house-shape']`. They need `stylelint` 18 or later, an optional peer.

The token-only stylelint preset bans literal colours, lengths, durations, easings and font
values, and lets `var()` read only kit tokens and the prefixes you allow. Declarations inside
`@font-face` may name a self-hosted face and its weight range literally (`kit/font-tokens`):

```js
// stylelint.config.js
export default {
  extends: ['ui-kit/stylelint/tokens'],
  rules: { 'kit/token-prefix': [true, { allowPrefixes: ['--app-'] }] },
};
```

The drift counter treats `ui-kit`, a scoped `@scope/ui-kit` and their subpaths as the kit;
`--fail` exits non-zero when any drift is found. The contract gate (`tooling/contract`) is the
kit's own release check.

## Release

Update `CHANGELOG.md` and the `version` in `package.json`, run `pnpm contract --update` if
the contract grew, and commit. Then `pnpm release`
refuses a dirty tree or stale generated tokens, runs the checks (including the contract and version-step gate), the build, the
installed-package check, the Storybook build and the visual suite (which fails without approved
baselines) under `nice`, commits the contract snapshot to `contract/history/vX.Y.Z/` on your branch, commits `dist/` on a detached release commit, tags it `vX.Y.Z` and returns to your
branch (also when a step fails). Only tags carry `dist/`; branches never track it. Push
the tag with `git push origin vX.Y.Z`.
