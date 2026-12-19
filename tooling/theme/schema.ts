/**
 * One schema for every token file and preset (the kit's tokens/, a project's own preset, and the
 * generator's input). The token build validates each file here before it reads a value.
 */
import { z } from 'zod';

const tokenTypes = ['color', 'dimension', 'fontFamily', 'fontWeight', 'number', 'duration', 'cubicBezier', 'shadow', 'string'] as const;
type TokenType = (typeof tokenTypes)[number];

/** A reference to another token, such as `{sys.color.primary}`; it takes that token's value. */
const alias = z.string().regex(/^\{[a-z0-9-]+(\.[a-z0-9-]+)+\}$/, 'an alias such as {sys.color.primary}');
const pattern = (regex: RegExp, message: string) => z.union([alias, z.string().regex(regex, message)]);

/** The value each `$type` accepts: an alias or a CSS value of that kind. */
const valueOf: Record<TokenType, z.ZodType> = {
  color: pattern(/^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgb|rgba|hsl|hsla|oklch|oklab|color-mix|color)\(.+\)|transparent|currentcolor)$/i, 'a colour'),
  dimension: z.union([
    pattern(/^(0|-?\d*\.?\d+(px|rem|em|ch|%))$/, 'a length in px, rem, em, ch or %'),
    // A sum of other tokens, such as an inset made of an edge and a padding.
    z.string().regex(/^calc\((\s*(\{[a-z0-9-]+(\.[a-z0-9-]+)+\}|-?\d*\.?\d+(px|rem|em|ch|%)?|[-+*/()]))+\s*\)$/, 'a calc() of aliases and lengths'),
  ]),
  duration: pattern(/^\d*\.?\d+ms$/, 'a duration in ms'),
  fontFamily: z.union([alias, z.string().regex(/[a-z]/i, 'font family names'), z.array(z.string().min(1)).min(1)]),
  fontWeight: z.union([pattern(/^\d{3}$/, 'a weight from 100 to 900'), z.number().int().min(1).max(1000)]),
  number: z.union([pattern(/^-?\d*\.?\d+%?$/, 'a number or percentage'), z.number().finite()]),
  cubicBezier: z.union([pattern(/^(cubic-bezier\(.+\)|linear|ease(-in|-out|-in-out)?)$/, 'a cubic-bezier() or keyword easing'), z.array(z.number().finite()).length(4)]),
  shadow: z.string().min(1),
  string: z.string(),
};

const tokenFields = {
  $value: z.unknown(),
  $type: z.enum(tokenTypes).optional(),
  $description: z.string().optional(),
};

/** One token; its `$type` is its own or the nearest group's, and its value must fit that type. */
export const tokenOf = (inherited?: TokenType) =>
  z.strictObject(tokenFields).superRefine((token, context) => {
    const type = token.$type ?? inherited;
    if (!type) return context.addIssue({ code: 'custom', path: ['$type'], message: 'a token needs a $type (its own or its group\'s)' });
    const result = valueOf[type].safeParse(token.$value);
    if (!result.success) context.addIssue({ code: 'custom', path: ['$value'], message: `${JSON.stringify(token.$value)} is not ${type}: ${result.error.issues[0]?.message ?? ''}` });
  });

type TokenGroup = { [key: string]: unknown };

/** A DTCG group: `$type`/`$description` metadata, then lower-case keys holding tokens or groups. */
const groupOf = (inherited?: TokenType): z.ZodType<TokenGroup> =>
  z.record(z.string(), z.unknown()).superRefine((group, context) => {
    const empty = !Object.keys(group).some((key) => !key.startsWith('$'));
    if (empty && '$type' in group) context.addIssue({ code: 'custom', message: 'a token needs a $value' });
    const ownType = z.enum(tokenTypes).safeParse(group.$type);
    if ('$type' in group && !ownType.success) context.addIssue({ code: 'custom', path: ['$type'], message: `unknown $type ${String(group.$type)}` });
    const type = ownType.success ? ownType.data : inherited;
    for (const [key, value] of Object.entries(group)) {
      if (key === '$type' || key === '$description') continue;
      if (!/^[a-z0-9][a-z0-9-]*$/.test(key)) {
        context.addIssue({ code: 'custom', path: [key], message: 'token names are lower-case kebab case' });
        continue;
      }
      const isToken = typeof value === 'object' && value !== null && '$value' in value;
      const result = (isToken ? tokenOf(type) : groupOf(type)).safeParse(value);
      if (!result.success) for (const issue of result.error.issues) context.addIssue({ ...issue, path: [key, ...issue.path] } as never);
    }
  });

export const token = tokenOf();
export const tokenGroup = groupOf();

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, 'a six-digit hex colour');
const hct = z.strictObject({ hue: z.number().min(0).max(360), chroma: z.number().min(0).max(200) });
const tone = z.number().min(0).max(100);

/** A seed colour: a six-digit hex or an HCT hue and chroma. */
export const color = z.union([hex, hct]);

export const seeds = z.strictObject({ primary: color, secondary: color, tertiary: color });

/** A neutral seed: a colour, or one brand seed's hue at a given chroma. */
const neutralSeed = z.union([
  color,
  z.strictObject({ seed: z.enum(['primary', 'secondary', 'tertiary']), chroma: z.number().min(0).max(200) }),
]);
const perMode = <T extends z.ZodType>(value: T) => z.union([value, z.strictObject({ light: value, dark: value })]);
const modeTones = z.strictObject({ light: tone, dark: tone });

export const variants = ['tonalSpot', 'neutral', 'vibrant', 'expressive', 'fidelity', 'content', 'monochrome', 'rainbow', 'fruitSalad'] as const;

/** Brand roles whose tone a preset may pin per mode and contrast level; each is read from its own palette. */
export const tunableRoles = [
  'primary', 'on-primary', 'primary-container', 'on-primary-container',
  'secondary', 'on-secondary', 'secondary-container', 'on-secondary-container',
  'tertiary', 'on-tertiary', 'tertiary-container', 'on-tertiary-container',
] as const;

/** Surface roles a preset may pin per mode and contrast level; each is read from the neutral palette. */
export const surfaceRoles = [
  'surface', 'surface-dim', 'surface-bright',
  'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest',
] as const;

const contrastTones = z.union([tone, z.strictObject({ standard: tone.optional(), medium: tone.optional(), high: tone.optional() })]);
const surfaceTones = z.strictObject({ light: contrastTones.optional(), dark: contrastTones.optional() });
/** The inverse surface and its text, read from the `inverseNeutral` palette (or the neutral one). */
export const inverseRoles = ['inverse-surface', 'inverse-on-surface'] as const;

/** Outline roles, read from the neutral-variant palette. */
export const outlineRoles = ['outline', 'outline-variant'] as const;

/** Status roles, each read from its own status palette. */
export const statusRoles = ['success', 'warning', 'error'].flatMap((name) => [name, `on-${name}`, `${name}-container`, `on-${name}-container`]);

const pinnable = [...tunableRoles, ...surfaceRoles, ...inverseRoles, ...outlineRoles, ...statusRoles];
const tones = z.strictObject(Object.fromEntries(pinnable.map((role) => [role, surfaceTones.optional()])) as Record<string, z.ZodOptional<typeof surfaceTones>>);

const accentName = z.string().regex(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/, 'a lower-case kebab-case name');
const accent = z.union([color, z.strictObject({ seed: color, ink: modeTones.optional(), container: modeTones.optional() })]);

/** How the colour roles are generated: everything but the seeds is optional and opt-in. */
export const schemeOptions = {
  neutral: perMode(neutralSeed).optional(),
  neutralVariant: perMode(neutralSeed).optional(),
  inverseNeutral: perMode(neutralSeed).optional(),
  floor: z.strictObject({ darkest: tone }).optional(),
  variant: z.enum(variants).optional(),
  tones: tones.optional(),
  accents: z.record(accentName, accent).optional(),
  status: z.strictObject({ success: color.optional(), warning: color.optional(), error: color.optional() }).optional(),
};

/** A preset: three seed colours, optional scheme options, and token overrides; a token file only. */
export const preset = z.strictObject({
  $description: z.string().optional(),
  seeds,
  ...schemeOptions,
  tokens: tokenGroup.optional().default({}),
});

export type PresetFile = z.infer<typeof preset>;

/** Parses a token or preset file, naming the file and the path of the first problem. */
export function parseFile<T>(schema: z.ZodType<T>, json: unknown, file: string): T {
  const result = schema.safeParse(json);
  if (result.success) return result.data;
  const issues = result.error.issues.map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`);
  throw new Error(`${file} is not a valid token file:\n  ${issues.join('\n  ')}`);
}
