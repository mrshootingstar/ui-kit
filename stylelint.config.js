/** Component CSS may use tokens only: the shipped token preset, plus the kit's own naming rules. */
export default {
  extends: ['stylelint-config-standard', './tooling/stylelint/tokens.js'],
  plugins: ['./tooling/stylelint/house-shape.js'],
  ignoreFiles: ['src/tokens/**', 'dist/**', 'storybook-static/**'],
  rules: {
    'kit/token-prefix': [true, { allowPrefixes: ['--_kit-', '--trigger-width'] }],
    'selector-class-pattern': ['^kit-[a-z0-9-]+(__[a-z0-9-]+)?$', { message: 'Use kit-block or kit-block__element class names' }],
    'custom-property-pattern': ['^_?kit-[a-z0-9-]+$', { message: 'Custom properties start with kit- (or _kit- when private)' }],
    'keyframes-name-pattern': '^kit-[a-z0-9-]+$',
    'import-notation': 'string',
    'kit/house-shape': true,
  },
  overrides: [{ files: ['src/stories/**/*.css'], rules: { 'unit-disallowed-list': null } }],
};
