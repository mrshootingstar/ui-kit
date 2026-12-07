import fontTokens from './font-tokens.js';
import tokenPrefix from './token-prefix.js';

/**
 * Token-only CSS: no literal colours, lengths, durations, easings or font values; every `var()` reads
 * a kit token or an allowed project prefix. Font values inside `@font-face` may be literal. The kit's
 * own component CSS uses this preset.
 *   export default { extends: ['ui-kit-tooling/stylelint/tokens'],
 *     rules: { 'kit/token-prefix': [true, { allowPrefixes: ['--app-'] }] } };
 */
export const literalUnits = ['px', 'rem', 'em', 'pt', 'pc', 'cm', 'mm', 'in', 'vh', 'vw', 'vmin', 'vmax', 'ch', 'ex', 'ms', 's'];

export default {
  plugins: [tokenPrefix, fontTokens],
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'color', 'cubic-bezier'],
    'unit-disallowed-list': literalUnits,
    'kit/font-tokens': true,
    'kit/token-prefix': true,
  },
};
