import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist', 'storybook-static', 'node_modules'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  { files: ['**/*.cjs'], languageOptions: { sourceType: 'commonjs', globals: globals.node } },
  {
    // Shipped code reaches the platform only through the ports; the browser adapters are the one place
    // that touches these globals. No exception lists: a new use fails the lint.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/adapters/**', 'src/**/*.test.{ts,tsx}', 'src/**/*.stories.tsx', 'src/stories/**', 'src/stories.test.tsx'],
    rules: {
      'no-restricted-globals': [
        'error',
        ...[
          'window',
          'document',
          'navigator',
          'location',
          'history',
          'localStorage',
          'sessionStorage',
          'matchMedia',
          'setTimeout',
          'clearTimeout',
          'setInterval',
          'clearInterval',
          'requestAnimationFrame',
          'cancelAnimationFrame',
          'queueMicrotask',
          'performance',
          'Date',
          'ResizeObserver',
          'IntersectionObserver',
          'MutationObserver',
          'fetch',
          'getComputedStyle',
          // DOM classes used as values (instanceof checks, constructors); type positions stay allowed.
          'Element',
          'HTMLElement',
          'Node',
          'EventTarget',
        ].map((name) => ({ name, message: 'Reach the platform through a port (src/ports) and inject the browser adapter.' })),
      ],
      // DOM queries and focus moves on elements: containment, matching, lookup, measuring, focus and text selection.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'CallExpression[callee.property.name=/^(contains|matches|closest|focus|blur|querySelector|querySelectorAll|getElementById|getBoundingClientRect|getClientRects|scrollIntoView|setSelectionRange)$/]',
          message: 'DOM queries and focus belong in a browser adapter (src/adapters) behind a port.',
        },
        {
          selector: 'MemberExpression[property.name=/^(activeElement|ownerDocument|isConnected|defaultView|selectionStart|selectionEnd)$/]',
          message: 'DOM queries and focus belong in a browser adapter (src/adapters) behind a port.',
        },
      ],
    },
  },
);
