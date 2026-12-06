/** Layer boundaries for the kit. No exception lists: a new crossing fails `pnpm check`. */
const notShipped = '(\\.stories\\.tsx$|\\.test\\.tsx?$|^src/stories/|^src/stories\\.test\\.tsx$)';
const shipped = { path: '^src/', pathNot: notShipped };

module.exports = {
  forbidden: [
    {
      name: 'shipped-code-stays-out-of-tooling',
      comment: 'Components and entry points never import stories, tests, scripts or build tooling.',
      severity: 'error',
      from: shipped,
      to: { path: `${notShipped}|^scripts/|^tokens/|^tooling/|^\\.storybook/` },
    },
    {
      name: 'core-stays-unopinionated',
      comment:
        'Core (components, internals, the core entry) never imports a token file, preset, icon set, story or tool: every look is an input.',
      severity: 'error',
      from: { path: '^src/(core\\.ts$|index\\.ts$|components/|internal/)', pathNot: notShipped },
      to: { path: `^src/tokens/|^src/stories/|^tokens/|^tooling/|\\.stories\\.tsx$|\\.css$` },
    },
    {
      name: 'ports-are-contracts-only',
      comment: 'Ports hold types and contract constants; they import nothing from the kit.',
      severity: 'error',
      from: { path: '^src/ports/' },
      to: { path: '^src/', pathNot: '^src/ports/' },
    },
    {
      name: 'adapters-implement-ports-only',
      comment: 'Browser adapters depend on the ports and nothing else in the kit.',
      severity: 'error',
      from: { path: '^src/adapters/' },
      to: { path: '^src/', pathNot: '^src/(adapters|ports)/' },
    },
    {
      name: 'internal-stays-below-components',
      comment: 'Internals never import components or adapters; they receive platform ports as arguments.',
      severity: 'error',
      from: { path: '^src/internal/', pathNot: notShipped },
      to: { path: '^src/(components|adapters)/' },
    },
    {
      name: 'adapters-only-in-public-wrappers',
      comment: 'Only a public component file (src/components/<Name>/<Name>.tsx) injects the browser adapters; its parts take ports.',
      severity: 'error',
      from: { path: '^src/', pathNot: `^src/components/[^/]+/[A-Z][A-Za-z]*\\.tsx$|^src/adapters/|${notShipped}` },
      to: { path: '^src/adapters/' },
    },
    {
      name: 'one-entry-per-layer',
      comment: 'Code outside a layer reaches it through its index: src/internal, src/ports, src/adapters, and each component folder.',
      severity: 'error',
      from: { path: '^src/(components|internal|adapters|ports)/([^/]+)', pathNot: notShipped },
      to: {
        path: '^src/(internal|ports|adapters)/.+|^src/components/[^/]+/.+',
        pathNot: [
          '^src/(internal|ports|adapters)/index\\.ts$',
          '^src/components/[^/]+/index\\.ts$',
          '^src/$1/',
        ],
      },
    },
    {
      name: 'entries-use-layer-indexes',
      comment: 'Package entry points import components and internals only through their index files.',
      severity: 'error',
      from: { path: '^src/[^/]+\\.tsx?$', pathNot: notShipped },
      to: {
        path: '^src/(internal|ports|adapters|components)/',
        pathNot: ['^src/(internal|ports|adapters)/index\\.ts$', '^src/components/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'components-stay-in-their-folder',
      comment: 'A component reaches another component only through that component index.',
      severity: 'error',
      from: { path: '^src/components/([^/]+)/', pathNot: notShipped },
      to: { path: '^src/components/', pathNot: ['^src/components/$1/', '^src/components/[^/]+/index\\.ts$'] },
    },
    {
      name: 'headless-stays-unstyled',
      comment: 'The headless entry re-exports React Aria Components only, never styled kit code or CSS.',
      severity: 'error',
      from: { path: '^src/headless\\.ts$' },
      to: { path: '^src/' },
    },
    {
      name: 'runtime-deps-only-react-and-rac',
      comment: 'Shipped code depends only on react, react-dom (peers), react-aria-components and its date library, plus the bundled chart maths below.',
      severity: 'error',
      from: shipped,
      to: {
        dependencyTypes: ['npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-no-pkg', 'npm-unknown', 'core'],
        pathNot: 'node_modules/(react|react-dom|react-aria-components|@internationalized/date|d3-scale|d3-shape)/',
      },
    },
    {
      name: 'd3-only-in-chart-layout',
      comment: 'd3-scale and d3-shape are bundled dev dependencies (board, 2026-12-06); only the pure chart layout may import them.',
      severity: 'error',
      from: { path: 'src/', pathNot: '^src/components/Chart/layout\\.ts$' },
      to: { path: 'node_modules/d3-(scale|shape)/' },
    },
    {
      name: 'no-unresolvable-in-shipped-code',
      severity: 'error',
      from: shipped,
      to: { couldNotResolve: true },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'require', 'node', 'default', 'types'] },
  },
};
