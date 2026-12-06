# Third-party assets and sources

The kit package ships no third-party fonts or images. Its only third-party icons are the
Material Symbols paths in `ui-kit/icons` and the one built-in `open_in_new` glyph, listed below. Third-party notices are in [NOTICE](NOTICE).

| Asset | Source | Licence | Use |
| --- | --- | --- | --- |
| Colour-role algorithm and role names | `@material/material-color-utilities` 0.4.0 (Google) | Apache-2.0 | Development dependency; generates the colour values in `src/tokens/tokens.css` and the preset files at build time. Its code ships only inside the prebuilt `ui-kit-theme` bin (below). |
| Bundled code of the `ui-kit-theme` bin (`dist/bin/ui-kit-theme.js`): Style Dictionary, Material color utilities, zod, Prettier, zip.js, glob and their dependencies | npm packages, bundled unmodified at build time | Apache-2.0, MIT, BSD-3-Clause, BlueOak-1.0.0; each package's licence text and NOTICE are written to `dist/bin/THIRD-PARTY-LICENSES.txt` by the build | Development tool only; the components never import it. |
| Type scale, state-layer opacities, easing curves | Material Design 3 specification (Google) | Apache-2.0 (Material Design tokens) | Values in `tokens/ref.json` and `tokens/sys.json`. |
| Behaviour | `react-aria-components` (Adobe) | Apache-2.0 | Runtime dependency, installed from npm, not vendored. |
| Icon paths shipped as `ui-kit/icons` (`src/icons.ts`: check, circle, close, cloud_off, error, event_available, event_busy, globe (Material Symbols `public`), help, lock, mail, place (Material Symbols `location_on`), refresh, search, sms, star, sync, sync_problem, today, undo, verified, warning) | [Material Symbols](https://github.com/google/material-design-icons) (Google), Outlined, weight 400, copied from the `@material-symbols/svg-400` 0.47.1 package | Apache-2.0; licence copy shipped in `licenses/material-symbols-LICENSE`, attribution in `NOTICE` | SVG path strings, unmodified, shipped in the package. Add only glyphs a consumer needs. |
| Built-in open-in-new mark (`src/internal/Mark.tsx`: open_in_new), drawn by `Link` with `isExternal` | [Material Symbols](https://github.com/google/material-design-icons) (Google), Outlined, weight 400, copied from the `@material-symbols/svg-400` 0.47.1 package | Apache-2.0; licence copy shipped in `licenses/material-symbols-LICENSE`, attribution in `NOTICE` | One SVG path string, unmodified, shipped in the core components. |
| Story icons (`src/stories/icons/symbols.ts`: add, arrow_back, arrow_forward, check, check_circle, chevron_right, close, error, expand_more (keyboard_arrow_down), home, info, menu, menu_book, more_vert, open_in_new, person, remove, search, settings, star, star (filled), visibility, visibility_off, warning) | [Material Symbols](https://github.com/google/material-design-icons) (Google), Outlined, weight 400 (star (filled) is the fill-1 form), copied from the `@material-symbols/svg-400` 0.47.1 package | Apache-2.0; licence copy in `src/stories/icons/LICENSE`, attribution in `NOTICE` | SVG path strings, unmodified, showcase only; not exported. Add only glyphs a story uses. |

Fonts named in the default stacks (Roboto Flex, Roboto, Roboto Mono) are not bundled; they
are used only if the consuming project or the device provides them.
