/**
 * Installs the packed kit into an empty folder and imports it the way a consumer does: every
 * `exports` entry must resolve, every code entry must load in Node, and every CSS entry must exist.
 * Run after `pnpm build` (the release does). Peers and React Aria come from this checkout.
 * It installs the same tarball into an empty npm project and runs the prebuilt `ui-kit-theme` bin
 * on plain Node, with no TypeScript runner on the path.
 * Then it does the same for the optional tooling package: installs it with its own dependencies
 * (linked from this checkout, nothing else on the path), imports its modules and runs its drift CLI.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { build, type Rollup } from 'vite';
import { dirname, join } from 'node:path';

const root = join(import.meta.dirname, '..');
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as { name: string; exports: Record<string, unknown> };
const work = mkdtempSync(join(tmpdir(), 'ui-kit-package-'));

try {
  execFileSync('pnpm', ['pack', '--pack-destination', work], { cwd: root, stdio: 'ignore' });
  const tarball = readdirSync(work).find((file) => file.endsWith('.tgz'));
  if (!tarball) throw new Error('pnpm pack wrote no tarball');
  const modules = join(work, 'node_modules');
  const installed = join(modules, manifest.name);
  mkdirSync(installed, { recursive: true });
  execFileSync('tar', ['-xzf', join(work, tarball), '-C', installed, '--strip-components', '1']);
  for (const dependency of ['react', 'react-dom', 'react-aria-components', '@internationalized/date']) {
    mkdirSync(join(modules, dependency, '..'), { recursive: true });
    symlinkSync(join(root, 'node_modules', dependency), join(modules, dependency), 'dir');
  }

  const problems: string[] = [];
  const sample = (pattern: string, target: string) => {
    if (!pattern.includes('*')) return [{ entry: pattern, target }];
    const [prefix] = target.split('*') as [string];
    const folder = join(installed, prefix);
    if (!existsSync(folder)) return [];
    // Subpath patterns match across `/`, so nested files (presets/<name>/<Component>.css) are entries too.
    return readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((file) => file.isFile())
      .map((file) => join(file.parentPath, file.name).slice(folder.length).replace(/^\//, ''))
      .map((file) => ({ entry: pattern.replace('*', file.replace(/\.css$/, '')), target: prefix + file }));
  };
  const styleFiles: { entry: string; target: string }[] = [];
  for (const [entry, value] of Object.entries(manifest.exports)) {
    const target = typeof value === 'string' ? value : (value as Record<string, string>).import!;
    const files = sample(entry, target);
    if (files.length === 0) problems.push(`${entry}: no files at ${target}`);
    for (const file of files) if (!existsSync(join(installed, file.target))) problems.push(`${file.entry}: missing ${file.target}`);
    if (typeof value === 'string' && entry.endsWith('.css')) styleFiles.push(...files);
  }
  for (const preset of ['m3-expressive', 'plain'])
    for (const file of ['system', 'Button'])
      if (!styleFiles.some((style) => style.entry === `./presets/${preset}/${file}.css`)) problems.push(`./presets/${preset}/${file}.css: not shipped`);

  // Node resolves every CSS entry through `exports`, the way a consumer's bundler does.
  const resolver = join(work, 'resolve.cjs');
  writeFileSync(
    resolver,
    `const expected = ${JSON.stringify(styleFiles.map((file) => [`${manifest.name}${file.entry.slice(1)}`, join(installed, file.target)]))};\n` +
      `const fs = require('node:fs');\nfor (const [specifier, path] of expected) { let found; try { found = require.resolve(specifier); } catch (error) { console.log(specifier + ': ' + error.message); continue; } if (fs.realpathSync(found) !== fs.realpathSync(path)) console.log(specifier + ': resolves to ' + found); }\n`,
  );
  const unresolved = execFileSync('node', [resolver], { cwd: work, encoding: 'utf8' }).trim();
  if (unresolved) problems.push(...unresolved.split('\n'));

  const codeEntries = Object.entries(manifest.exports)
    .filter(([, value]) => typeof value === 'object' && value !== null && 'import' in value)
    .map(([entry]) => `${manifest.name}${entry.slice(1)}`);
  const probe = join(work, 'probe.mjs');
  writeFileSync(
    probe,
    codeEntries.map((specifier) => `const m${codeEntries.indexOf(specifier)} = await import(${JSON.stringify(specifier)}).catch((error) => { console.error(${JSON.stringify(specifier)}, error.message); process.exit(1); });`).join('\n') +
      `\nif (typeof m${codeEntries.findIndex((specifier) => specifier.endsWith('/core'))}.Button !== 'function') { console.error('core has no Button'); process.exit(1); }\n`,
  );
  try {
    execFileSync('node', [probe], { cwd: work, stdio: 'pipe' });
  } catch (error) {
    problems.push(`import failed: ${String((error as { stderr?: Buffer }).stderr ?? error)}`);
  }

  // Every shipped module is a client module, so server components in a Next.js App Router project can import the kit.
  const scripts = (readdirSync(join(installed, 'dist'), { recursive: true }) as string[]).filter((name) => name.endsWith('.js') && !name.startsWith('types/') && !name.startsWith('stylelint/') && !name.startsWith('bin/'));
  for (const file of scripts)
    if (!readFileSync(join(installed, 'dist', file), 'utf8').startsWith('"use client";')) problems.push(`dist/${file}: does not start with "use client"`);

  problems.push(...(await checkRouteSplitting(work)));
  problems.push(...(await checkTooltiplessIconButton(work)));

  problems.push(...checkThemeBin(join(work, 'npm-consumer'), join(work, tarball)));
  problems.push(...checkTooling(join(work, 'tooling-consumer')));

  if (problems.length > 0) {
    console.error(`package-check:\n  ${problems.join('\n  ')}`);
    process.exitCode = 1;
  } else {
    console.log(
      `package-check: ${Object.keys(manifest.exports).length} entries resolve (${styleFiles.length} CSS files through Node); ${codeEntries.length} code entries load as client modules; TooltiplessIconButton bundles without tooltip code; ui-kit-theme runs from an npm install on plain Node; the tooling package imports and its drift CLI runs.`,
    );
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

/** Installs the packed kit into an empty npm project with npm itself and runs `ui-kit-theme` with only Node on the path. */
function checkThemeBin(consumer: string, tarball: string): string[] {
  mkdirSync(consumer);
  writeFileSync(join(consumer, 'package.json'), JSON.stringify({ name: 'example-consumer', private: true, type: 'module' }));
  try {
    execFileSync('npm', ['install', tarball, '--omit=peer', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline', '--no-package-lock'], {
      cwd: consumer,
      stdio: 'pipe',
    });
  } catch (error) {
    return [`npm install of the packed kit failed: ${String((error as { stderr?: Buffer }).stderr ?? error)}`];
  }
  const preset = { seeds: { primary: '#3f5f90', secondary: '#6b5f3a', tertiary: '#3d6e6a' }, accents: { water: '#4a7398' } };
  writeFileSync(join(consumer, 'example.preset.json'), JSON.stringify(preset));
  const env = { ...process.env, PATH: `${dirname(process.execPath)}:/usr/bin:/bin` };
  try {
    execFileSync(join(consumer, 'node_modules', '.bin', 'ui-kit-theme'), ['example.preset.json', '-o', 'theme.css', '--scope', '[data-example]'], { cwd: consumer, env, stdio: 'pipe' });
    const theme = readFileSync(join(consumer, 'theme.css'), 'utf8');
    if (!theme.includes('[data-example])') || !theme.includes('--kit-sys-color-accent-water:')) return ['ui-kit-theme (npm): the scope or the accent is missing from its output'];
  } catch (error) {
    return [`ui-kit-theme (npm) failed: ${String((error as { stderr?: Buffer }).stderr ?? error)}`];
  }
  return [];
}

/** Installs `tooling/` into an empty consumer, imports each module and runs `ui-kit-drift` on a fixture. */
function checkTooling(consumer: string): string[] {
  const tooling = join(root, 'tooling');
  const toolingManifest = JSON.parse(readFileSync(join(tooling, 'package.json'), 'utf8')) as {
    name: string;
    dependencies: Record<string, string>;
    peerDependencies: Record<string, string>;
    exports: Record<string, string>;
    bin: Record<string, string>;
  };
  const modules = join(consumer, 'node_modules');
  const installed = join(modules, toolingManifest.name);
  mkdirSync(installed, { recursive: true });
  execFileSync('pnpm', ['pack', '--pack-destination', consumer], { cwd: tooling, stdio: 'ignore' });
  const tarball = readdirSync(consumer).find((file) => file.endsWith('.tgz'));
  if (!tarball) return ['tooling: pnpm pack wrote no tarball'];
  execFileSync('tar', ['-xzf', join(consumer, tarball), '-C', installed, '--strip-components', '1']);
  for (const dependency of [...Object.keys(toolingManifest.dependencies), ...Object.keys(toolingManifest.peerDependencies)]) {
    mkdirSync(join(modules, dependency, '..'), { recursive: true });
    symlinkSync(join(root, 'node_modules', dependency), join(modules, dependency), 'dir');
  }
  const bin = join(modules, '.bin');
  mkdirSync(bin);
  symlinkSync(join(modules, 'tsx', 'dist', 'cli.mjs'), join(bin, 'tsx'));
  for (const [name, file] of Object.entries(toolingManifest.bin)) symlinkSync(join(installed, file), join(bin, name));
  const env = { ...process.env, PATH: `${bin}:${dirname(process.execPath)}:/usr/bin:/bin` };

  const problems: string[] = [];
  const modulesToImport = Object.keys(toolingManifest.exports).filter((entry) => entry !== './package.json');
  writeFileSync(
    join(consumer, 'probe.mts'),
    modulesToImport.map((entry) => `await import(${JSON.stringify(toolingManifest.name + entry.slice(1))});`).join('\n') + '\n',
  );
  try {
    execFileSync('tsx', ['probe.mts'], { cwd: consumer, env, stdio: 'pipe' });
  } catch (error) {
    problems.push(`tooling import failed: ${String((error as { stderr?: Buffer }).stderr ?? error)}`);
  }

  mkdirSync(join(consumer, 'app'));
  writeFileSync(join(consumer, 'app', 'Form.tsx'), "import { Button } from '@example/ui-kit';\nexport const Form = () => <form><Button>Save</Button><button>Cancel</button></form>;\n");
  const drift = (args: string[]) => {
    try {
      return { code: 0, output: execFileSync('ui-kit-drift', args, { cwd: consumer, env, encoding: 'utf8' }) };
    } catch (error) {
      const failed = error as { status?: number; stdout?: string; stderr?: string };
      return { code: failed.status ?? -1, output: `${failed.stdout ?? ''}${failed.stderr ?? ''}` };
    }
  };
  const counted = drift(['app']);
  if (counted.code !== 0 || !/button/i.test(counted.output)) problems.push(`ui-kit-drift app: exit ${counted.code}, output ${counted.output.trim()}`);
  const failing = drift(['app', '--fail']);
  if (failing.code !== 1) problems.push(`ui-kit-drift app --fail: expected exit 1 for drift, got ${failing.code}`);

  return problems;
}


/**
 * Builds a two-route app against the installed kit: the landing route uses Button, a lazy route uses
 * Select and NativeSelect. The landing route's first load must carry no select code, and the native
 * select's chunk no listbox (#85).
 */
async function checkRouteSplitting(work: string): Promise<string[]> {
  const app = join(work, 'split-app');
  mkdirSync(app);
  writeFileSync(join(app, 'landing.js'), `import { Button } from '${manifest.name}/core';\nexport const landing = Button;\nexport const route = () => import('./route.js');\nexport const nativeRoute = () => import('./native-route.js');\n`);
  writeFileSync(join(app, 'route.js'), `import { Select } from '${manifest.name}/core';\nexport const route = Select;\n`);
  writeFileSync(join(app, 'native-route.js'), `import { NativeSelect } from '${manifest.name}/core';\nexport const route = NativeSelect;\n`);
  const output = (await build({
    root: app,
    configFile: false,
    logLevel: 'silent',
    build: {
      write: false,
      minify: false,
      rollupOptions: { input: join(app, 'landing.js'), external: [/^react($|\/)/, /^react-dom($|\/)/, /^react-aria-components($|\/)/, /^@internationalized\/date($|\/)/], preserveEntrySignatures: 'strict' },
    },
  })) as Rollup.RollupOutput | Rollup.RollupOutput[];
  const chunks = (Array.isArray(output) ? output : [output]).flatMap((result) => result.output).filter((item): item is Rollup.OutputChunk => item.type === 'chunk');
  const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
  const firstLoad = (chunk: Rollup.OutputChunk, seen = new Set<string>()): string[] => {
    if (seen.has(chunk.fileName)) return [];
    seen.add(chunk.fileName);
    return [chunk.code, ...chunk.imports.flatMap((name) => (byName.has(name) ? firstLoad(byName.get(name)!, seen) : []))];
  };
  const problems: string[] = [];
  const entry = chunks.find((chunk) => chunk.isEntry);
  if (!entry) return ['route splitting: no entry chunk'];
  if (firstLoad(entry).some((code) => code.includes('kit-select'))) problems.push('route splitting: the landing route loads select code it never uses');
  const native = chunks.find((chunk) => chunk.facadeModuleId?.endsWith('native-route.js'));
  if (!native) problems.push('route splitting: no chunk for the native select route');
  else if (firstLoad(native).some((code) => /\b(ListBox|Popover)\b/.test(code))) problems.push('route splitting: NativeSelect pulls in the listbox or popover');
  return problems;
}

/**
 * Builds one-component apps against the installed kit with React Aria bundled for real (the cost is its
 * code): one renders TooltiplessIconButton, which must carry no tooltip or overlay-position code (#93);
 * a control renders IconButton, which must, so the markers stay valid when React Aria changes.
 * Markers: the RAC Tooltip's default class and a string literal of React Aria's calculatePosition.
 */
async function checkTooltiplessIconButton(work: string): Promise<string[]> {
  const app = join(work, 'tooltipless-app');
  mkdirSync(app);
  const markers = ['react-aria-Tooltip', 'totalHeight'];
  const bundle = async (name: string) => {
    writeFileSync(join(app, `${name}.js`), `import { createElement } from 'react';\nimport { ${name} } from '${manifest.name}/core';\nexport const App = () => createElement(${name}, { icon: 'x', label: 'Menu' });\n`);
    const output = (await build({
      root: app,
      configFile: false,
      logLevel: 'silent',
      build: { write: false, minify: false, rollupOptions: { input: join(app, `${name}.js`), external: [/^react($|\/)/, /^react-dom($|\/)/], preserveEntrySignatures: 'strict' } },
    })) as Rollup.RollupOutput | Rollup.RollupOutput[];
    const code = (Array.isArray(output) ? output : [output]).flatMap((result) => result.output).map((item) => (item.type === 'chunk' ? item.code : '')).join('\n');
    return markers.filter((marker) => code.includes(marker));
  };
  const problems: string[] = [];
  const control = await bundle('IconButton');
  if (control.length !== markers.length) problems.push(`tooltipless icon button: IconButton no longer carries the markers ${markers.filter((marker) => !control.includes(marker)).join(', ')}; pick new ones`);
  const found = await bundle('TooltiplessIconButton');
  if (found.length > 0) problems.push(`tooltipless icon button: TooltiplessIconButton pulls in tooltip code (${found.join(', ')})`);
  return problems;
}
