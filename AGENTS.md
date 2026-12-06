# UI kit — goals and rules for agents

A reusable, themeable React component kit with a showcase site, built so that any project can
adopt it and still own its look and feel. This file is the brief; read it before any change.

## Privacy (hard rule)

This repo is public: everything committed or tagged here is published. It must never contain private data:
- no personal names, emails, account IDs, keys or tokens;
- no names, URLs, content or screenshots from the projects that consume it;
- no copied application code that hasn't been made generic.

History before 8.2.0, every issue and the issue templates live in the private repo `ui-kit-archive`. Never push the archive's branches or tags here; the local `archive` remote fetches no tags. Push only `main` and the release tag being shipped.

Examples, stories and fixtures use neutral placeholder content. Commit metadata uses the
neutral author configured in this repo. If you are unsure whether something is private, leave
it out and ask.

## Goals

1. **One kit, many projects.** Components, tokens and the showcase live here. Projects install
   the kit from a git tag and never fork it.
2. **Behaviour from React Aria Components.** Accessibility, keyboard, focus and pointer
   behaviour come from React Aria Components (unstyled). The kit owns only the look.
3. **Projects own their look and feel.** Every visual decision is overridable without forking:
   - **Layered tokens:** reference (raw values) → system (roles: color, type, shape, space,
     motion, elevation) → component (per-component custom properties). A project overrides
     any layer with its own token file.
   - **CSS custom properties** per component, documented in each component's story.
   - **CSS cascade layers:** all kit CSS sits in `@layer kit`, so a project's CSS wins without
     `!important`.
   - **Stable state hooks:** style states through React Aria's `data-*` attributes (for
     example `[data-pressed]`, `[data-focus-visible]`, `[data-disabled]`) and stable class
     names, never internal DOM structure.
   - **Theme presets:** Material 3 Expressive is the default preset, with **square button
     shapes**. **Buttons are never round (owner rule):** no pill or fully round corners on
     Button, IconButton or any other button, in any preset, and no token or option that would
     allow it. Decline such requests and point to this rule. A second, plain preset proves the system. Presets are token files
     only, applied with `data-theme` on any subtree.
   - **`className` on every component,** merged with the kit's own classes.
   - **Headless escape hatch:** the unstyled React Aria Components are re-exported, so a
     project can use any behaviour with fully custom styling.
   - **Density** changes padding only, and can never push a tap target below the tap-size
     token.
   - Don't use runtime CSS-in-JS themes or ThemeProvider props.
   - No `variant`, `color` or `radius` props beyond the preset's own component variants.
   - Don't style through internal class names or DOM structure.
   - Don't hard-code a value a token could carry.
4. **A showcase site, like the classic Bootstrap docs.** Storybook (chosen over lighter tools
   for its accessibility and visual-testing support), with:
   - a single overview page that shows every component;
   - one story per component and state;
   - a live toolbar for theme preset, light and dark, contrast level (standard, medium, high)
     and density;
   - the accessibility addon.

   It is deployed as a static site. It's also where the visual and accessibility tests run.
5. **Accessible by default.** WCAG 2.2 AA in every preset, mode and contrast level. Tap targets
   are at least 24×24 CSS px, reached by padding; projects can raise the size through a token.
   Keyboard focus is always visible, nothing is conveyed by colour alone, and motion respects
   reduced-motion.
6. **Layout primitives.** A responsive 4/8/12-column grid (Material's window classes) and a page-section primitive (labels and
   titles above content, flush-left text, one reading order). Layout places content; components
   own their own look.

## Engineering rules

- **Stack:** React (peer dependency), TypeScript (strict), Vite.
- **Tokens:** Style Dictionary, compiled to CSS custom properties. Colour schemes come from
  Material's color utilities: three seeds (primary, secondary, tertiary), each with its own
  tonal palette, at standard, medium and high contrast.
- **No literal colours or sizes in component CSS;** stylelint enforces it.
- **Generic only.** A component joins the kit only if it is application-agnostic. Anything
  tied to one product's domain stays in that product. One implementation per component (one
  Button, not several).
- **Self-contained.** The package never depends on private or unpublished packages. Runtime
  dependencies are React (peer), React Aria Components and its own date library
  `@internationalized/date` (pinned to the version React Aria resolves); reference libraries
  are dev-only. The chart maths (`d3-scale`, `d3-shape`, ISC) are dev dependencies bundled into the
  build, chosen by the advisory board on 2026-12-06; they never become runtime dependencies.
- **Keep it simple.** Build only components a consumer needs now. No speculative components,
  options or layers.
- **One source of truth** for each token and each component.
- **Tests:** unit and interaction tests per component, axe on every story, and visual snapshots
  of the overview page in light and dark at each contrast level.
- **Distribution:** compiled JS, type declarations and CSS, with React as a peer dependency.
  Semantic versions and a hand-kept CHANGELOG (no release tooling until there is a second
  package). Git tags first; a registry later, if ever.
- **Migration from existing code** into this kit is a behaviour migration to React Aria
  Components, not a file copy: each moved component gets its tests and is verified with
  keyboard and screen reader.
- **Licences:**
  - record the source and licence of every third-party asset (tokens, fonts, icons) in
    `LICENSES.md`;
  - material derived from Apache-2.0 sources keeps its licence and NOTICE;
  - fonts are self-hosted under the OFL, with their licence files.
  - The repo is public with no licence (all rights reserved; `package.json` stays `UNLICENSED`), by the owner's decision of 2026-12-01.

## Versioning and compatibility

**Release cadence (owner rule):** pool several accepted issues into one release. Release only when a batch is worth it or a consumer is blocked, not after each request. Accepted work waits on the next release's branch.

Every release stays backward compatible unless it is a major version. The tools enforce this;
it is not a habit.

**The public contract** is everything a consumer can depend on:
- exported names and their TypeScript types and props, from every package entry point;
- documented CSS custom properties (`--kit-ref-*`, `--kit-sys-*`, `--kit-comp-*`);
- `data-*` state hooks, `kit-*` class names and preset names;
- the `data-theme`, `data-mode`, `data-contrast` and `data-density` attributes and their values;
- package entry points (`exports`) and peer dependency ranges.

**Rules:**
- **Patch:** fixes only.
- **Minor:** additions only, such as new exports, optional props, new variants and new tokens.
  The gate accepts a changed existing declaration in a minor only in the two cases it can prove
  (see "Enforcement"); anything else that changes waits for a major.
- **Major:** anything else in the contract, such as a removal, rename, type narrowing, new
  required prop, token or hook change, or an intentional visual change that is not a bug fix.
- **0.x follows the same rules:** a minor never breaks; a breaking change waits for the next
  major (1.0.0 from 0.x).
- **Deprecate one minor ahead:** a dev-only console warning (`import.meta.env.DEV`) and a
  CHANGELOG entry ship in a minor; the removal ships in a later major.
- **Every major ships an upgrade note** in the CHANGELOG, and a codemod where the change is
  mechanical.
- **Projects pin exact tags.** [CONSUMERS.md](CONSUMERS.md) lists each consumer by a neutral id
  and the tag it pins. Never name a private project there; the owner keeps the mapping outside
  the repo.

**Enforcement.** `contract/` holds the committed snapshot of the contract, one sorted list
per file; a line is a key, or a key and a value:
- `api.txt`: for every code entry and condition in `package.json` `exports` (types and runtime
  JS), the exported names; for type entries, each export's full resolved type (external
  re-exports such as `ui-kit/headless` included, unions sorted, package paths normalised), and
  every declaration and import binding of the emitted `.d.ts` files they reach, keyed by file and
  name;
- `package.txt`: each `exports` mapping by entry and condition with its target, the peer
  ranges, and the exact pin of each runtime dependency (`react-aria-components`; a range fails);
- `api.txt` also holds, one level deep, the full type of each external type the kit's
  declarations import (such as React Aria's `ButtonProps`); named types inside them are not
  expanded, which is why the dependency is pinned;
- `defaults.txt`: each component's prop defaults (such as `Button.variant`);
- `data-hooks.txt`: which component writes or styles which `data-*` attribute, with every value
  it can take (from the prop types; the expression text when that is not a literal union);
- `classes.txt`, `presets.txt`;
- `token-values.txt`: every `--kit-*` value, keyed by property and the selector it is declared
  under;
- `api-shapes.txt`: the structure behind `api.txt`, read by the compiler from the emitted `.d.ts`
  files, for every declaration and type-entry export the kit itself declares: its members with
  optionality, readonly and resolved types, union members, signatures, type parameters, and
  whether it is component input props (the first parameter type of a component that an entry
  exports, or of one of its parts such as `ChoiceTileGroup.Tile`, found by structure, never by
  name). It is metadata for the bump classifier, not contract lines of its own;
- `history/v<version>/`: the snapshot of each release. `pnpm release` adds it on the branch when
  it tags; v0.3.0 was extracted from a read-only worktree of its tag. Every snapshot folder has
  a `manifest.json` with each file's sha256 and line count.

`contract/usage.tsx` is a hand-kept consumer that uses every export and kit-owned prop; `pnpm
typecheck` compiles it, so a new required prop or a narrowed type fails even after the snapshot
is updated. Only add to it.

`pnpm contract`, part of `pnpm check` and so of `pnpm release`, fails when:
- the snapshot does not match the sources. With no removals or changes, run
  `pnpm contract --update` and commit `contract/` with the change;
- `contract/history/` holds no snapshot at or below the version, or that snapshot's manifest is
  missing or any file it lists is missing, empty, truncated or edited (it fails closed; git tags
  are not consulted);
- the version in `package.json` is too small a step from the newest snapshot in history for what
  changed since: a removed key, or a changed line in any file but
  `token-values.txt` needs a major, except the changed `api.txt` lines classified as minor below;
  a new key at least a minor; a changed token value at least a patch;
- a token value changed and the CHANGELOG entry for the version does not name the token;
- a pinned dependency's version changed, unless the version's CHANGELOG entry names it on a
  "Dependency" line; `pnpm check` type-checks `contract/usage.tsx` first, and any type change
  the new version brings still counts on its own.

Additions are a minor at most (the owner's ruling of 2026-12-02). A changed existing declaration
is a minor when the gate proves from the structure in `api-shapes.txt` of both releases that it
only grew:
1. **Optional members added.** A plain object type (an interface, a type literal, or an
   intersection of type literals and named types; never a mapped or conditional type) keeps every
   member exactly (name, optionality, readonly, resolved type), its signatures and its type
   parameters, and adds only optional properties. A props type the compiler can only print as text,
   because a named part is a union (`{ … } & FieldNaming`, say), counts when its named parts are the
   same and its literal keeps every member letter for letter and adds only optional, non-readonly
   ones. A component or entry export whose text changed only because its props grew that way
   follows that verdict.
2. **Union members added.** A string-literal union (a variant, size or tone list, say) keeps every
   member and adds members. So may a value typed as an array of one, its union written out or
   named by an alias declared in the same file (such as `iconNames: IconName[]`).

Everything else is a major, because it can break a consumer: removing anything, even an optional
prop or a union member, a readonly flip, a required member added, a changed callback or return
type, a changed mapped or conditional type, and any changed line without valid structure on both
sides (missing or malformed metadata). Every changed line (declarations and each entry point's
resolved export) gets its own verdict; apart from the props link above, one passing line never
excuses another. `pnpm contract` prints each verdict with its reason when the version step is too
small. `contract/usage.tsx` stays the backstop. The promise is bounded accordingly: code that
enumerates props or union members exhaustively (`Record<keyof Props, …>`, `satisfies` objects
listing every prop, exhaustive switches over a kit union) is outside it (README). Removing a
declaration the `.d.ts` never exported (an internal table or helper type) is not a change by
itself: whatever used it shows on the exported lines, which are judged as above. A new icon is a
name added to `IconName` and its path to the internal table, so it is a minor; an internal table
whose type spells out its contents would still change as a value and need a major. A line that
only gains or loses an `import("…").` qualifier (TypeScript prints `CalendarDateTime` bare once a
kit file imports it by name) is unchanged.

Snapshots from before 9.1.1 have no `api-shapes.txt`: against one of them every changed `api.txt`
line counts as a major, as before. Snapshots 9.1.1–9.2.0 also hold an `open-unions.txt` from the
retired open-union rule; the gate ignores it. Released snapshots are never edited. Visual diffs
join the gate in 0.4.

## Roadmap (in order; each step ships and is used before the next)

1. Scaffold: package build, Storybook, token pipeline, stylelint, test runner, CI checks.
2. Tokens and the Material 3 default preset: three-seed schemes and the contrast levels; shape
   (square buttons), type, space, motion and elevation.
3. First components: Button (filled, tonal, outlined, text; square default), IconButton, and
   a text field (filled).
4. Theming proof: a second preset with a different shape, colour and type, built from a token
   file alone; plus one project override example.
5. Layout: Grid and PageSection.
6. More components as consumers need them, each arriving with its story, tests and docs:
   Checkbox, Radio, Switch, Select, Menu, Dialog, Tabs, Chips, Card, List, Progress, Tooltip.

## Definition of done for a component

- It works through React Aria Components, with keyboard and screen reader verified.
- It is styled only through tokens and custom properties, inside `@layer kit`.
- It has stories for every variant and state, and appears on the overview page.
- axe passes, and visual snapshots exist in light and dark at each contrast level.
- Its documented custom properties and state hooks are listed in its story.
