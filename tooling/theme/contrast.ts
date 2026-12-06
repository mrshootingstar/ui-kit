type Scheme = Record<string, string>;

function luminance(hex: string) {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two six-digit hex colours. */
export function ratio(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

export const surfaceTiers = [
  'surface', 'surface-dim', 'surface-bright',
  'surface-container-lowest', 'surface-container-low', 'surface-container',
  'surface-container-high', 'surface-container-highest',
] as const;

export type SurfaceTier = (typeof surfaceTiers)[number];

/** The container tiers from the page up: each must sit visibly further from the page than the one before. */
export const containerTiers = ['surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest'] as const;

/** The least contrast step between neighbouring tiers (the page first) before they read as one surface. */
export const tierStep = 1.03;

/** Container tiers that collapse into the page or into the tier below, as readable lines; empty when they step apart. */
export function tierFailures(scheme: Scheme): string[] {
  let previous = 1;
  let below = 'surface';
  return containerTiers.flatMap((tier) => {
    const value = ratio(scheme[tier]!, scheme.surface!);
    const step = value / previous;
    const line = step >= tierStep ? [] : [`${tier} is ${value.toFixed(2)}:1 against surface, too close to ${below} (needs a ${tierStep}:1 step)`];
    previous = value;
    below = tier;
    return line;
  });
}

/** Text pairs every scheme must meet at 4.5:1. */
export const textPairs = [
  ['on-primary', 'primary'],
  ['on-primary-container', 'primary-container'],
  ['on-secondary', 'secondary'],
  ['on-secondary-container', 'secondary-container'],
  ['on-tertiary', 'tertiary'],
  ['on-tertiary-container', 'tertiary-container'],
  ['on-error', 'error'],
  ['on-error-container', 'error-container'],
  ['on-surface', 'surface'],
  ['on-surface', 'surface-container-highest'],
  ['on-surface-variant', 'surface'],
  ['on-surface-variant', 'surface-container-highest'],
  ['error', 'surface'],
  ['inverse-on-surface', 'inverse-surface'],
  ['inverse-primary', 'inverse-surface'],
  ['on-success', 'success'],
  ['on-success-container', 'success-container'],
  ['on-warning', 'warning'],
  ['on-warning-container', 'warning-container'],
  ['success', 'surface'],
  ['warning', 'surface'],
  ['on-primary-fixed', 'primary-fixed'],
  ['on-secondary-fixed', 'secondary-fixed'],
  ['on-tertiary-fixed', 'tertiary-fixed'],
] as const;

/** Primary is the link ink, so it reads at 4.5:1 on every surface tier a link can sit on (#161). */
export const primaryPairs = surfaceTiers.map((tier): [string, string] => ['primary', tier]);

/** Pairs for each accent the scheme holds: its ink on every surface tier and both text pairs. */
export function accentPairs(scheme: Scheme): [string, string][] {
  const names = Object.keys(scheme).flatMap((role) => /^accent-(.+)-container$/.exec(role)?.slice(1) ?? []);
  return names.flatMap((name) => [
    ...surfaceTiers.map((tier): [string, string] => [`accent-${name}`, tier]),
    [`on-accent-${name}`, `accent-${name}`],
    [`on-accent-${name}-container`, `accent-${name}-container`],
  ]);
}

/** Every text pair (with the scheme's accents) below 4.5:1, and every collapsed container tier, as readable lines; empty when all pass. */
export function contrastFailures(scheme: Scheme): string[] {
  const text = [...textPairs, ...primaryPairs, ...accentPairs(scheme)].flatMap(([fg, bg]) => {
    const value = ratio(scheme[fg]!, scheme[bg]!);
    return value >= 4.5 ? [] : [`${fg} on ${bg} is ${value.toFixed(2)}:1, below 4.5:1`];
  });
  return [...text, ...tierFailures(scheme)];
}

/** Outlines below 3:1 against a surface tier, as readable lines. In 1.x these warn; a later major fails them. */
export function outlineWarnings(scheme: Scheme): string[] {
  return surfaceTiers.flatMap((tier) => {
    const value = ratio(scheme.outline!, scheme[tier]!);
    return value >= 3 ? [] : [`outline on ${tier} is ${value.toFixed(2)}:1, below 3:1`];
  });
}
