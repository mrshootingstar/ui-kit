import stylelint from 'stylelint';

/**
 * Optional house-shape rule, off unless a project enables it:
 *   plugins: ['ui-kit/tooling/stylelint/house-shape'], rules: { 'kit/house-shape': [true, { corner: '4px', tile: '12px' }] }
 * One corner token (`corner`, 4px by default) for every component, 0 on bars, full rounding only
 * for the named round anatomy, and the tile corner (`tile`, 12px by default) only on the card shape. The field corner
 * (`--kit-sys-shape-field`) is the house corner or the bar, and only the filled-field shapes may use it. Checks token
 * aliases and border-radius declarations; computed corners belong to the visual suite.
 */
export const ruleName = 'kit/house-shape';
export const roundAnatomy = ['radio', 'avatar', 'switch', 'progress-dot', 'step-marker'];

const messages = stylelint.utils.ruleMessages(ruleName, {
  rejected: (property, value, expected) => `${property}: ${value} must be ${expected}`,
});

const squareShapes = ['var(--kit-sys-shape-corner)', 'var(--kit-sys-shape-bar)'];

/** The card shape alone may take the larger tile corner, for a card laid out as a large content tile. */
const tileShapes = ['--kit-comp-card-shape'];

/** The filled-field shapes, which follow the field corner (the house corner, or the bar for square fields). */
export const fieldShapes = ['--kit-comp-text-field-shape', '--kit-comp-search-field-shape', '--kit-comp-select-menu-shape'];

/** A round token belongs to its anatomy: only `--kit-comp-…-radio-shape` may use the radio token. */
function componentShapes(property) {
  if (tileShapes.includes(property)) return [...squareShapes, 'var(--kit-sys-shape-tile)'];
  if (fieldShapes.includes(property)) return [...squareShapes, 'var(--kit-sys-shape-field)'];
  const anatomy = roundAnatomy.find((name) => property === `--kit-comp-${name}-shape` || property.endsWith(`-${name}-shape`));
  return anatomy ? [...squareShapes, `var(--kit-sys-shape-round-${anatomy})`] : squareShapes;
}

const fixedAliases = (corner, tile) => ({
  '--kit-ref-shape-house': corner,
  '--kit-ref-shape-none': '0',
  '--kit-ref-shape-full': '9999px',
  '--kit-ref-shape-tile': tile,
  '--kit-sys-shape-corner': 'var(--kit-ref-shape-house)',
  '--kit-sys-shape-bar': 'var(--kit-ref-shape-none)',
  '--kit-sys-shape-tile': 'var(--kit-ref-shape-tile)',
  '--kit-sys-shape-field': ['var(--kit-sys-shape-corner)', 'var(--kit-sys-shape-bar)'],
  ...Object.fromEntries(roundAnatomy.map((name) => [`--kit-sys-shape-round-${name}`, 'var(--kit-ref-shape-full)'])),
});

function expectation(property, fixed) {
  if (property in fixed) return [fixed[property]].flat();
  if (/^--kit-(ref|sys)-shape-/.test(property)) return ['one of the named shape tokens (unknown shape token)'];
  if (/^--kit-comp-[a-z0-9-]+-shape$/.test(property)) return componentShapes(property);
  if (/^border(-[a-z]+)*-radius$/.test(property)) return ['/^var\\(--kit-comp-[a-z0-9-]+-shape\\)$/'];
  return null;
}

const rule = (enabled, options) => (root, result) => {
  if (!enabled) return;
  const fixed = fixedAliases(options?.corner ?? '4px', options?.tile ?? '12px');
  root.walkDecls((decl) => {
    const expected = expectation(decl.prop, fixed);
    if (!expected) return;
    const value = decl.value.trim();
    const ok = expected.some((option) =>
      option.startsWith('/') ? new RegExp(option.slice(1, -1)).test(value) : option === value,
    );
    if (ok) return;
    stylelint.utils.report({
      ruleName,
      result,
      node: decl,
      message: messages.rejected(decl.prop, value, expected.join(' or ')),
    });
  });
};

rule.ruleName = ruleName;
rule.messages = messages;

export default stylelint.createPlugin(ruleName, rule);
