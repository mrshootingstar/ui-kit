#!/usr/bin/env tsx
/**
 * ui-kit-theme <preset.json> -o <theme.css> [--scope <selector>] [--system-mode]
 * Writes a project's preset as a stand-alone token file: the kit's base tokens with the preset's
 * overrides, and its colour roles at every mode and contrast. Fails when a text pair is below 4.5:1.
 * Run it from the project, where `ui-kit` is installed. The kit package also ships it prebuilt
 * (`bin.ts`, bundled with its dependencies), reading the kit's own token tree.
 */
import { realpathSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { main, type Base } from './theme-file.ts';

export { main, themeFile, type Base } from './theme-file.ts';

const projectBase = (): Base => createRequire(join(process.cwd(), 'package.json'))('ui-kit/tokens.json') as Base;

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(import.meta.filename)) await main(projectBase);
