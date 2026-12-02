/**
 * Entry of the prebuilt `ui-kit-theme` bin in the kit package (dist/bin/ui-kit-theme.js). It is
 * bundled with its dependencies, so it runs on plain Node from npm or pnpm, and reads the token tree
 * shipped next to it (dist/tokens.json), so the theme always matches the installed kit.
 */
import { readFileSync } from 'node:fs';
import { main, type Base } from './theme-file.ts';

await main(() => JSON.parse(readFileSync(new URL('../tokens.json', import.meta.url), 'utf8')) as Base);
