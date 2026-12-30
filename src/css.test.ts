import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { componentCss } from '../scripts/component-css';
import * as kit from './index';

const srcDir = join(import.meta.dirname);

function cssFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'stories' ? [] : cssFiles(path);
    const entryFile = ['styles.css', 'core.css'].some((name) => path === join(srcDir, name));
    return entry.name.endsWith('.css') && !entryFile ? [path] : [];
  });
}

describe('shipped CSS', () => {
  it.each(cssFiles(srcDir))('%s sits entirely inside @layer kit', (path) => {
    const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').trim();
    expect(css.startsWith('@layer kit {')).toBe(true);
    expect(css.endsWith('}')).toBe(true);
    const body = css.slice('@layer kit {'.length, -1);
    let depth = 0;
    for (const char of body) {
      depth += char === '{' ? 1 : char === '}' ? -1 : 0;
      expect(depth).toBeGreaterThanOrEqual(0);
    }
    expect(depth).toBe(0);
  });

  it('declares the kit layer before importing anything', () => {
    const entry = readFileSync(join(srcDir, 'styles.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(entry.trimStart().startsWith('@layer kit;')).toBe(true);
  });

  it('declares the kit layer before importing anything in core.css', () => {
    expect(readFileSync(join(srcDir, 'core.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').trimStart().startsWith('@layer kit;')).toBe(true);
  });
});

const imports = (file: string) => [...readFileSync(join(srcDir, file), 'utf8').matchAll(/@import "\.\/([^"]+)";/g)].map((match) => match[1]!);

describe('CSS entry points', () => {
  it('keeps styles.css as the default tokens plus core', () => {
    expect(imports('styles.css')).toEqual(['tokens/tokens.css', 'core.css']);
  });

  it('keeps core.css free of token values: no token file, only the accessibility fallbacks', () => {
    const files = imports('core.css');
    expect(files.filter((file) => file.startsWith('tokens/'))).toEqual([]);
    expect(files[0]).toBe('internal/fallbacks.css');
  });

  it('lists every component CSS file in core.css and in the per-component build, and nothing else', () => {
    const components = readdirSync(join(srcDir, 'components')).map((name) => `components/${name}/${name}.css`);
    const shipped = [...components, 'internal/Mark.css', 'internal/OnFill.css', 'internal/Placeholder.css', 'internal/Spinner.css', 'internal/fallbacks.css'].sort();
    expect([...imports('core.css')].sort()).toEqual(shipped);
    for (const folder of readdirSync(join(srcDir, 'components'))) expect(Object.keys(componentCss)).toContain(folder);
    for (const [name, files] of Object.entries(componentCss)) {
      expect(Object.keys(kit), `${name} is a public component`).toEqual(expect.arrayContaining([name === 'Navigation' ? 'NavigationBar' : name === 'Snackbar' ? 'SnackbarHost' : name === 'Chart' ? 'LineChart' : name]));
      expect(files[0], name).toBe('internal/fallbacks.css');
      expect(files.some((file) => /^components\/[^/]+\/[^/]+\.css$/.test(file)), name).toBe(true);
      for (const file of files) expect(shipped, `${name}: ${file}`).toContain(file);
    }
  });

  it.each(Object.entries(componentCss))('ships %s with the CSS of everything it renders', (name, files) => {
    const folder = files.filter((file) => file.startsWith('components/')).at(-1)!.split('/')[1]!;
    const dir = join(srcDir, 'components', folder);
    const own = folder === name ? readdirSync(dir).filter((file) => /^[A-Z]\w*\.tsx$/.test(file) && !/\.(stories|test)\.tsx$/.test(file)) : [`${name}.tsx`];
    const sources = own.map((file) => readFileSync(join(dir, file), 'utf8')).join('\n');
    const needed = [...sources.matchAll(/from '\.\.\/(?:\.\.\/internal\/(Field|Mark|Spinner)|([A-Z]\w+))'/g)].map(([, internal, component]) =>
      internal === 'Field' ? 'components/TextField/TextField.css' : internal ? `internal/${internal}.css` : `components/${component}/${component}.css`,
    );
    for (const file of needed) expect(files).toContain(file);
  });
});

describe('disabled state', () => {
  // Disabled differs from enabled by more than colour: every disabled style draws the shared shape cue.
  // A rule that only leaves disabled elements out styles nothing disabled.
  const disabledStyles = cssFiles(srcDir).filter((path) => readFileSync(path, 'utf8').replaceAll(':not([data-disabled])', '').includes('[data-disabled]'));

  it.each(disabledStyles)('%s draws the disabled shape cue from the system token', (path) => {
    expect(readFileSync(path, 'utf8')).toContain('var(--kit-sys-state-disabled-outline-style)');
  });
});

describe('naked structure', () => {
  // Without a token file, a comp token inside a target-size max() would void the whole declaration.
  it.each(cssFiles(srcDir))('%s keeps every target-size max() valid without tokens', (path) => {
    for (const [expression] of readFileSync(path, 'utf8').matchAll(/max\((?:[^()]|\([^()]*(?:\([^()]*\))?[^()]*\))*\)/g)) {
      if (!expression.includes('--kit-sys-target-floor')) continue;
      const bare = [...expression.matchAll(/var\((--kit-[a-z0-9-]+)\)/g)].map((match) => match[1]);
      expect(bare.filter((name) => !name!.startsWith('--kit-sys-target-')), expression).toEqual([]);
    }
  });
});
