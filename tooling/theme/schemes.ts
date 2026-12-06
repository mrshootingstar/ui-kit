import {
  argbFromHex,
  DynamicScheme,
  Hct,
  hexFromArgb,
  MaterialDynamicColors,
  TonalPalette,
  Variant,
} from '@material/material-color-utilities';
import { ratio, surfaceTiers, type SurfaceTier } from './contrast.ts';

export type HueChroma = { hue: number; chroma: number };
export type Color = string | HueChroma;
export type Seeds = { primary: Color; secondary: Color; tertiary: Color };
export type Mode = 'light' | 'dark';
export type Contrast = 'standard' | 'medium' | 'high';
export type Scheme = Record<string, string>;
export type ModeTones = { light: number; dark: number };
/** A surface tone: one for every contrast level, or per level (a level left out keeps the generated tone). */
export type ContrastTones = number | Partial<Record<Contrast, number>>;
export type SurfaceTones = Partial<Record<Mode, ContrastTones>>;
type BrandSeed = 'primary' | 'secondary' | 'tertiary';
export type NeutralSeed = Color | { seed: BrandSeed; chroma: number };
type PerMode<T> = T | { light: T; dark: T };
export type Accent = Color | { seed: Color; ink?: ModeTones; container?: ModeTones };

export type StatusSeeds = { success?: Color; warning?: Color; error?: Color };

/** Optional generator settings; leaving one out keeps the 0.5 behaviour. */
export type SchemeOptions = {
  neutral?: PerMode<NeutralSeed>;
  neutralVariant?: PerMode<NeutralSeed>;
  /** The palette of the inverse surface and its text (snackbars, tooltips); left out, they come from the neutral palette. */
  inverseNeutral?: PerMode<NeutralSeed>;
  variant?: VariantName;
  /** The darkest tone any role may take, so nothing paints pure black; `shadow` and `scrim` are exempt. */
  floor?: { darkest: number };
  /** A tone per mode and, optionally, per contrast level; a level left out keeps the generated tone. */
  tones?: Partial<Record<string, SurfaceTones>>;
  accents?: Record<string, Accent>;
  /** Status hues of the preset's own, moved away from its brand seeds; each left out keeps the kit's. */
  status?: StatusSeeds;
};

export type VariantName = 'tonalSpot' | 'neutral' | 'vibrant' | 'expressive' | 'fidelity' | 'content' | 'monochrome' | 'rainbow' | 'fruitSalad';

const variantOf: Record<VariantName, Variant> = {
  tonalSpot: Variant.TONAL_SPOT,
  neutral: Variant.NEUTRAL,
  vibrant: Variant.VIBRANT,
  expressive: Variant.EXPRESSIVE,
  fidelity: Variant.FIDELITY,
  content: Variant.CONTENT,
  monochrome: Variant.MONOCHROME,
  rainbow: Variant.RAINBOW,
  fruitSalad: Variant.FRUIT_SALAD,
};

export const modes: readonly Mode[] = ['light', 'dark'];
export const contrasts: readonly Contrast[] = ['standard', 'medium', 'high'];
export const defaultMode: Mode = 'light';
export const defaultContrast: Contrast = 'medium';

const contrastLevel: Record<Contrast, number> = { standard: 0, medium: 0.5, high: 1 };

const roles = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer', 'inversePrimary',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer',
  'error', 'onError', 'errorContainer', 'onErrorContainer',
  'background', 'onBackground',
  'surface', 'onSurface', 'surfaceVariant', 'onSurfaceVariant',
  'surfaceDim', 'surfaceBright',
  'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer',
  'surfaceContainerHigh', 'surfaceContainerHighest',
  'inverseSurface', 'inverseOnSurface',
  'outline', 'outlineVariant', 'shadow', 'scrim', 'surfaceTint',
  'primaryFixed', 'primaryFixedDim', 'onPrimaryFixed', 'onPrimaryFixedVariant',
  'secondaryFixed', 'secondaryFixedDim', 'onSecondaryFixed', 'onSecondaryFixedVariant',
  'tertiaryFixed', 'tertiaryFixedDim', 'onTertiaryFixed', 'onTertiaryFixedVariant',
] as const;

type Role = (typeof roles)[number];

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** Status roles stay apart from the brand seeds: fixed, generic hues with their own palettes. */
export const statusSeeds = { success: '#2e7d32', warning: '#8f6a00' } as const;

const hctOf = (color: Color) => (typeof color === 'string' ? Hct.fromInt(argbFromHex(color)) : Hct.from(color.hue, color.chroma, 50));
const paletteOf = (color: Color) =>
  typeof color === 'string' ? TonalPalette.fromInt(argbFromHex(color)) : TonalPalette.fromHueAndChroma(color.hue, color.chroma);

function pick<T extends object>(value: PerMode<T> | string, mode: Mode): T | string {
  return typeof value === 'object' && 'light' in value && 'dark' in value ? value[mode] : value;
}

function neutralPalette(spec: PerMode<NeutralSeed> | undefined, seeds: Seeds, mode: Mode) {
  if (spec === undefined) return undefined;
  const chosen = pick(spec as PerMode<object>, mode) as NeutralSeed;
  if (typeof chosen === 'object' && 'seed' in chosen) return TonalPalette.fromHueAndChroma(hctOf(seeds[chosen.seed]).hue, chosen.chroma);
  return paletteOf(chosen);
}

/** The pinned tone for this mode and contrast level, if any. */
function pinnedTone(value: SurfaceTones | undefined, mode: Mode, contrast: Contrast) {
  const chosen = value?.[mode];
  return typeof chosen === 'number' ? chosen : chosen?.[contrast];
}

function dynamicScheme(seeds: Seeds, mode: Mode, contrast: Contrast, options: SchemeOptions = {}) {
  return new DynamicScheme({
    sourceColorHct: hctOf(seeds.primary),
    variant: variantOf[options.variant ?? 'tonalSpot'],
    specVersion: '2025',
    contrastLevel: contrastLevel[contrast],
    isDark: mode === 'dark',
    primaryPalette: paletteOf(seeds.primary),
    secondaryPalette: paletteOf(seeds.secondary),
    tertiaryPalette: paletteOf(seeds.tertiary),
    neutralPalette: neutralPalette(options.neutral, seeds, mode),
    neutralVariantPalette: neutralPalette(options.neutralVariant, seeds, mode),
    errorPalette: options.status?.error === undefined ? undefined : paletteOf(options.status.error),
  });
}

/** Text from the far end of a pinned fill's own palette: white on dark fills, near black on light ones. */
const onToneFor = (fill: number) => (fill <= 50 ? 100 : 10);

/**
 * Each accent is laid out like a primary palette. Its generated ink steps away from the surfaces
 * until it reads at 4.5:1 on every tier; pinned tones are used as given, so the check can fail them.
 */
function accentRoles(name: string, accent: Accent, mode: Mode, contrast: Contrast, colors: MaterialDynamicColors, surfaces: string[]) {
  const { seed, ink, container } = typeof accent === 'object' && 'seed' in accent ? accent : { seed: accent, ink: undefined, container: undefined };
  const scheme = dynamicScheme({ primary: seed, secondary: seed, tertiary: seed }, mode, contrast);
  const role = (dynamic: 'primary' | 'onPrimary' | 'primaryContainer' | 'onPrimaryContainer') => hexFromArgb(colors[dynamic]().getArgb(scheme));
  const tone = (value: number) => hexFromArgb(scheme.primaryPalette.tone(value));
  const readable = (hex: string) => surfaces.every((surface) => ratio(hex, surface) >= 4.5);
  const containerRoles = container
    ? [[`accent-${name}-container`, tone(container[mode])], [`on-accent-${name}-container`, tone(onToneFor(container[mode]))]]
    : [[`accent-${name}-container`, role('primaryContainer')], [`on-accent-${name}-container`, role('onPrimaryContainer')]];
  if (!ink && readable(role('primary'))) return [[`accent-${name}`, role('primary')], [`on-accent-${name}`, role('onPrimary')], ...containerRoles];
  let inkTone = ink ? ink[mode] : Math.round(Hct.fromInt(colors.primary().getArgb(scheme)).tone);
  if (!ink) while (!readable(tone(inkTone)) && inkTone > 0 && inkTone < 100) inkTone += mode === 'light' ? -1 : 1;
  return [[`accent-${name}`, tone(inkTone)], [`on-accent-${name}`, tone(onToneFor(inkTone))], ...containerRoles];
}

/**
 * Steps a generated ink away from the surfaces, one tone at a time, until it reads at 4.5:1 on every
 * tier: links and other primary text sit on cards and bars, not only on the page (#161).
 */
function readableOnEvery(hex: string, palette: TonalPalette, mode: Mode, surfaces: string[]) {
  const readable = (value: string) => surfaces.every((surface) => ratio(value, surface) >= 4.5);
  if (readable(hex)) return hex;
  let tone = Math.round(Hct.fromInt(argbFromHex(hex)).tone);
  while (!readable(hexFromArgb(palette.tone(tone))) && tone > 0 && tone < 100) tone += mode === 'light' ? -1 : 1;
  return hexFromArgb(palette.tone(tone));
}

const isSurface = (role: string): role is SurfaceTier => (surfaceTiers as readonly string[]).includes(role);

const statusNames = ['success', 'warning', 'error'] as const;
type StatusName = (typeof statusNames)[number];
const statusOf = (role: string) => statusNames.find((name) => role.replace(/^on-/, '').replace(/-container$/, '') === name);

/** The palettes a pinned or floored role is read from, at one mode and contrast. */
type Palettes = { scheme: DynamicScheme; inverse: TonalPalette; status: Record<StatusName, TonalPalette>; accents: Record<string, TonalPalette> };

/** The palette that holds a role's tones, or undefined for a role outside the tonal system. */
function paletteFor(role: string, palettes: Palettes): TonalPalette | undefined {
  const { scheme } = palettes;
  if (role === 'shadow' || role === 'scrim') return undefined;
  if (role === 'inverse-surface' || role === 'inverse-on-surface') return palettes.inverse;
  if (role === 'inverse-primary') return scheme.primaryPalette;
  const status = statusOf(role);
  if (status) return palettes.status[status];
  const accent = /^(?:on-)?accent-(.+?)(?:-container)?$/.exec(role)?.[1];
  if (accent) return palettes.accents[accent];
  if (role.startsWith('outline')) return scheme.neutralVariantPalette;
  if (role === 'surface-variant' || role === 'on-surface-variant') return scheme.neutralVariantPalette;
  if (role.includes('primary')) return scheme.primaryPalette;
  if (role.includes('secondary')) return scheme.secondaryPalette;
  if (role.includes('tertiary')) return scheme.tertiaryPalette;
  return scheme.neutralPalette;
}

/** Fills whose text role is filled in from the same palette when only the fill is pinned. */
const pairedText = (role: string) => {
  if (role.startsWith('on-') || role.startsWith('outline') || isSurface(role)) return undefined;
  return role === 'inverse-surface' ? 'inverse-on-surface' : `on-${role}`;
};

/**
 * Pinned tones at this mode and contrast level, each read from its role's own palette. A pinned
 * fill without its own pinned text role gets readable text from that palette; `surface` also sets
 * `background`. A mode or level left out keeps the generated tone.
 */
function pinnedRoles(tones: SchemeOptions['tones'], palettes: Palettes, mode: Mode, contrast: Contrast) {
  return Object.entries(tones ?? {}).flatMap(([role, value]) => {
    const tone = pinnedTone(value, mode, contrast);
    const palette = paletteFor(role, palettes);
    if (tone === undefined || palette === undefined) return [];
    const hex = hexFromArgb(palette.tone(tone));
    const text = pairedText(role);
    const textPinned = text !== undefined && pinnedTone(tones?.[text], mode, contrast) !== undefined;
    return [
      [role, hex],
      ...(role === 'surface' ? [['background', hex]] : []),
      ...(text !== undefined && !textPinned ? [[text, hexFromArgb(palette.tone(onToneFor(tone)))]] : []),
    ];
  });
}

/** Raises every role darker than the floor tone to that tone of its own palette (#48). */
function applyFloor(scheme: Scheme, darkest: number | undefined, palettes: Palettes): Scheme {
  if (darkest === undefined) return scheme;
  return Object.fromEntries(
    Object.entries(scheme).map(([role, hex]) => {
      const palette = paletteFor(role, palettes);
      if (palette === undefined || Hct.fromInt(argbFromHex(hex)).tone >= darkest) return [role, hex];
      return [role, hexFromArgb(palette.tone(darkest))];
    }),
  );
}

/** The inverse surface and its text, laid out as M3 lays out the neutral ones, from `inverseNeutral` when it is set. */
function inverseRoles(scheme: DynamicScheme, colors: MaterialDynamicColors) {
  return [
    ['inverse-surface', hexFromArgb(colors.inverseSurface().getArgb(scheme))],
    ['inverse-on-surface', hexFromArgb(colors.inverseOnSurface().getArgb(scheme))],
  ];
}

export function generateScheme(seeds: Seeds, mode: Mode, contrast: Contrast, options: SchemeOptions = {}): Scheme {
  const colors = new MaterialDynamicColors();
  const scheme = dynamicScheme(seeds, mode, contrast, options);
  const inverseScheme = options.inverseNeutral === undefined ? scheme : dynamicScheme(seeds, mode, contrast, { ...options, neutral: options.inverseNeutral });
  const brand = roles.map((role: Role) => [kebab(role), hexFromArgb(colors[role]().getArgb(scheme))]);
  // Each status hue is laid out like a primary palette, so it gets the same contrast guarantees.
  const chosenStatus = { ...statusSeeds, ...options.status };
  const statusSchemes = Object.fromEntries(
    (['success', 'warning'] as const).map((name) => [name, dynamicScheme({ primary: chosenStatus[name], secondary: chosenStatus[name], tertiary: chosenStatus[name] }, mode, contrast)]),
  ) as Record<'success' | 'warning', DynamicScheme>;
  const status = (['success', 'warning'] as const).flatMap((name) => {
    const role = (dynamic: 'primary' | 'onPrimary' | 'primaryContainer' | 'onPrimaryContainer') => hexFromArgb(colors[dynamic]().getArgb(statusSchemes[name]));
    return [
      [name, role('primary')],
      [`on-${name}`, role('onPrimary')],
      [`${name}-container`, role('primaryContainer')],
      [`on-${name}-container`, role('onPrimaryContainer')],
    ];
  });
  const palettes: Palettes = {
    scheme,
    inverse: inverseScheme.neutralPalette,
    status: { success: statusSchemes.success.primaryPalette, warning: statusSchemes.warning.primaryPalette, error: scheme.errorPalette },
    accents: Object.fromEntries(Object.entries(options.accents ?? {}).map(([name, accent]) => [name, paletteOf(typeof accent === 'object' && 'seed' in accent ? accent.seed : accent)])),
  };
  const base = Object.fromEntries([...brand, ...inverseRoles(inverseScheme, colors), ...status, ...pinnedRoles(options.tones, palettes, mode, contrast)]);
  const surfaces = surfaceTiers.map((tier) => base[tier]!);
  if (options.tones?.primary === undefined) base.primary = readableOnEvery(base.primary!, scheme.primaryPalette, mode, surfaces);
  const accents = Object.entries(options.accents ?? {}).flatMap(([name, accent]) => accentRoles(name, accent, mode, contrast, colors, surfaces));
  return applyFloor({ ...base, ...Object.fromEntries(accents) }, options.floor?.darkest, palettes);
}
