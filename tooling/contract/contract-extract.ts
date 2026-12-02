/** Reads the kit's public contract from its sources: one sorted list of lines per contract file. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, posix, relative, resolve } from 'node:path';
import ts from 'typescript';
import type { Contract } from './contract-compare.ts';
import { declarationFilesOf, readStructure, typeEntriesOf, type DeclarationFiles } from './contract-shapes.ts';

const sorted = (lines: Iterable<string>) => [...new Set(lines)].sort();
const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
const printer = ts.createPrinter({ removeComments: true });
const print = (node: ts.Node, source: ts.SourceFile) => oneLine(printer.printNode(ts.EmitHint.Unspecified, node, source));

/** Joins values that share a key, so every key appears once. */
function keyed(entries: [string, string][]): string[] {
  const values = new Map<string, string[]>();
  for (const [key, value] of entries) values.set(key, [...(values.get(key) ?? []), value]);
  return sorted([...values].map(([key, list]) => `${key}\t${[...new Set(list)].join(' | ')}`));
}

function program(root: string, entries: string[]): ts.Program {
  const config = ts.getParsedCommandLineOfConfigFile(join(root, 'tsconfig.json'), {}, {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
      throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
    },
  });
  if (!config) throw new Error('contract: cannot read tsconfig.json');
  const options = { ...config.options, noEmit: false, declaration: true, emitDeclarationOnly: true, outDir: undefined };
  return ts.createProgram(entries.map((file) => resolve(root, file)), options);
}

function statementName(statement: ts.Statement): string {
  if ('name' in statement && statement.name && ts.isIdentifier(statement.name as ts.Node)) {
    return (statement.name as ts.Identifier).text;
  }
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.map((declaration) => declaration.name.getText()).join(',');
  }
  return print(statement, statement.getSourceFile());
}

/** A package entry and condition, and the source file that builds its target. */
type EntryPoint = { entry: string; condition: string; kind: 'types' | 'runtime'; source: string };

/** Vite's `build.lib.entry` names, read from vite.config.ts without running it. */
function viteEntries(root: string): Record<string, string> {
  const file = join(root, 'vite.config.ts');
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const entries: Record<string, string> = {};
  const visit = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node) && node.name.getText() === 'entry' && ts.isObjectLiteralExpression(node.initializer)) {
      for (const property of node.initializer.properties) {
        if (ts.isPropertyAssignment(property) && ts.isStringLiteral(property.initializer)) {
          entries[property.name.getText().replace(/['"]/g, '')] = property.initializer.text;
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return entries;
}

/** Every `exports` entry and condition whose target is code, mapped back to its source; unknown targets fail. */
function entryPoints(root: string, exports: Record<string, unknown>): EntryPoint[] {
  const vite = viteEntries(root);
  const sourceOf = (base: string) =>
    ['.ts', '.tsx'].map((extension) => `src/${base}${extension}`).find((file) => existsSync(join(root, file)));
  return Object.entries(exports).flatMap(([entry, value]) => {
    const conditions = typeof value === 'string' ? { default: value } : (value as Record<string, string>);
    return Object.entries(conditions).flatMap(([condition, target]): EntryPoint[] => {
      // CSS, JSON and the stylelint presets copied from tooling/ are listed in package.txt, not typed here.
      if (/\.(css|json)$/.test(target) || target.startsWith('./dist/stylelint/')) return [];
      const types = /^\.\/dist\/types\/(.+)\.d\.ts$/.exec(target);
      const runtime = /^\.\/dist\/([^/]+)\.js$/.exec(target);
      const source = types ? sourceOf(types[1]!) : runtime ? vite[runtime[1]!] : undefined;
      if (!source) throw new Error(`contract: cannot map exports["${entry}"].${condition} (${target}) to a source file`);
      return [{ entry, condition, kind: types ? 'types' : 'runtime', source: source.replace(/^\.\//, '') }];
    });
  });
}

const resolveAlias = (checker: ts.TypeChecker, symbol: ts.Symbol) =>
  symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;

/** Union and intersection members in text order, so the checker's internal type order never shows. */
const canonicalMembers: ts.TransformerFactory<ts.Node> = (context) => (root) => {
  const sortedMembers = (types: readonly ts.TypeNode[]) =>
    context.factory.createNodeArray([...types].sort((a, b) => printSynthesized(a).localeCompare(printSynthesized(b))));
  const visit = (node: ts.Node): ts.Node => {
    const child = ts.visitEachChild(node, visit, context);
    if (ts.isUnionTypeNode(child)) return context.factory.updateUnionTypeNode(child, sortedMembers(child.types));
    if (ts.isIntersectionTypeNode(child)) return context.factory.updateIntersectionTypeNode(child, sortedMembers(child.types));
    return child;
  };
  return ts.visitNode(root, visit)!;
};

const blank = ts.createSourceFile('type.ts', '', ts.ScriptTarget.Latest);
const printSynthesized = (node: ts.Node) => oneLine(printer.printNode(ts.EmitHint.Unspecified, node, blank));

/** A type as canonical text: no truncation, sorted unions, and package paths without the node_modules layout. */
function typeText(checker: ts.TypeChecker, type: ts.Type, entry: ts.SourceFile, flags: ts.NodeBuilderFlags): string {
  const node = checker.typeToTypeNode(type, entry, ts.NodeBuilderFlags.NoTruncation | ts.NodeBuilderFlags.IgnoreErrors | flags);
  if (!node) return checker.typeToString(type, entry, ts.TypeFormatFlags.NoTruncation);
  const canonical = ts.transform(node, [canonicalMembers]).transformed[0]!;
  return printSynthesized(canonical).replace(/import\("[^"]*node_modules\/([^"]+)"\)/g, 'import("$1")');
}

/** The full resolved type of an export: signatures for values, every member for object types. */
function resolvedType(checker: ts.TypeChecker, exported: ts.Symbol, entry: ts.SourceFile): string {
  const symbol = resolveAlias(checker, exported);
  const text = (type: ts.Type, flags = ts.NodeBuilderFlags.None) => typeText(checker, type, entry, flags);
  const parts: string[] = [];
  if (symbol.flags & ts.SymbolFlags.Value) parts.push(`value: ${text(checker.getTypeOfSymbol(symbol))}`);
  if (symbol.flags & ts.SymbolFlags.Type) {
    const type = checker.getDeclaredTypeOfSymbol(symbol);
    const parameters = (symbol.declarations ?? [])
      .flatMap((declaration) => ('typeParameters' in declaration ? ((declaration.typeParameters as ts.NodeArray<ts.Node>) ?? []) : []))
      .map((parameter) => oneLine(parameter.getText()));
    const generics = parameters.length > 0 ? `<${[...new Set(parameters)].join(', ')}>` : '';
    const objectLike = !type.isUnion() && (type.flags & ts.TypeFlags.Object || type.isIntersection());
    const members = (objectLike ? checker.getPropertiesOfType(type) : [])
      .filter((property) => !property.name.startsWith('__@'))
      .map((property) => {
        const optional = property.flags & ts.SymbolFlags.Optional ? '?' : '';
        return `${property.name}${optional}: ${text(checker.getTypeOfSymbol(property))}`;
      })
      .sort();
    parts.push(`type${generics}: ${text(type, ts.NodeBuilderFlags.InTypeAlias)}${members.length > 0 ? ` { ${members.join('; ')} }` : ''}`);
  }
  return parts.join(' ; ');
}

/**
 * The API of every code entry in package.json `exports`: each declaration (imports included) of the
 * emitted .d.ts files the type entries reach, keyed `file#name`; each type entry's exports with their
 * full resolved types, external re-exports included; each runtime entry's exported values.
 * A changed line is breaking unless contract-classify.ts proves it an addition.
 */
function api(root: string, built: ts.Program, entries: EntryPoint[], declarations: Map<string, string>): string[] {
  const src = resolve(root, 'src');
  const dts = (file: string) => resolve(root, file).replace(/\.tsx?$/, '.d.ts');

  const lines: [string, string][] = [];
  const externals: { file: string; module: string; name: string }[] = [];
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    const text = declarations.get(file);
    if (text === undefined) throw new Error(`contract: no declarations emitted for ${relative(root, file)}`);
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const name = posix.normalize(relative(src, file).split('\\').join('/'));
    for (const statement of source.statements) {
      if (ts.isImportDeclaration(statement) || ts.isExportDeclaration(statement)) {
        const specifier = statement.moduleSpecifier;
        if (specifier && ts.isStringLiteral(specifier) && specifier.text.startsWith('.')) {
          const target = resolve(dirname(file), specifier.text);
          visit(declarations.has(`${target}.d.ts`) ? `${target}.d.ts` : join(target, 'index.d.ts'));
        }
      }
      if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
        const module = statement.moduleSpecifier.text;
        const bindings = statement.importClause?.namedBindings;
        if (!module.startsWith('.') && bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) externals.push({ file, module, name: (element.propertyName ?? element.name).text });
        }
      }
      lines.push([`${name}#${statementName(statement)}`, print(statement, source)]);
    }
  };

  const checker = built.getTypeChecker();
  for (const { entry, condition, kind, source: file } of entries) {
    if (kind === 'types') visit(dts(file));
    const source = built.getSourceFile(resolve(root, file));
    const module = source && checker.getSymbolAtLocation(source);
    if (!source || !module) throw new Error(`contract: cannot read entry ${file}`);
    for (const exported of checker.getExportsOfModule(module)) {
      const key = `entry ${entry} ${condition} exports ${exported.name}`;
      if (kind === 'types') lines.push([key, resolvedType(checker, exported, source)]);
      else if (resolveAlias(checker, exported).flags & ts.SymbolFlags.Value) lines.push([key, '']);
    }
  }
  for (const { file, module, name } of externals) lines.push([`external ${module} ${name}`, externalType(built, file, module, name)]);
  return keyed(lines).map((line) => line.replace(/\t$/, ''));
}

/**
 * The full resolved type of an external type the kit's declarations import (one level: its members are
 * printed, the named types they reference are not expanded), read through the import in the source file.
 */
function externalType(built: ts.Program, dtsFile: string, module: string, name: string): string {
  const checker = built.getTypeChecker();
  const source = ['.tsx', '.ts']
    .map((extension) => built.getSourceFile(dtsFile.replace(/\.d\.ts$/, extension)))
    .find((file) => file !== undefined);
  for (const statement of source?.statements ?? []) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    if (statement.moduleSpecifier.text !== module) continue;
    const bindings = statement.importClause?.namedBindings;
    const element = bindings && ts.isNamedImports(bindings) ? bindings.elements.find((e) => (e.propertyName ?? e.name).text === name) : undefined;
    const symbol = element && checker.getSymbolAtLocation(element.name);
    if (symbol && source) return resolvedType(checker, symbol, source);
  }
  throw new Error(`contract: cannot resolve ${name} from ${module} for ${dtsFile}`);
}

/** The CSS that ships: styles.css and every file it imports, in order, by owner (file name). */
function shippedCss(file: string): { owner: string; css: string }[] {
  const text = readFileSync(file, 'utf8');
  const imports = [...text.matchAll(/@import\s+"([^"]+)";/g)].map((match) => join(dirname(file), match[1]!));
  const own = text.replace(/@import\s+"[^"]+";/g, '');
  return [{ owner: basename(file, '.css'), css: own }, ...imports.flatMap(shippedCss)];
}

const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '');

/**
 * Every custom property value with the selector (and at-rules, `@layer` aside) it is declared under,
 * keyed `property @ selector`: values may change only if the CHANGELOG names the property.
 */
export function tokenValues(css: string): string[] {
  const entries: [string, string][] = [];
  const blocks: string[] = [];
  let buffer = '';
  const declaration = () => {
    const match = /^\s*(--kit-(?:ref|sys|comp)-[a-z0-9-]+)\s*:\s*([\s\S]+)$/.exec(buffer);
    const scope = blocks.filter((block) => !block.startsWith('@layer')).join(' / ');
    if (match) entries.push([`${match[1]} @ ${scope}`, oneLine(match[2]!)]);
    buffer = '';
  };
  for (const character of withoutComments(css)) {
    if (character === '{') {
      blocks.push(oneLine(buffer));
      buffer = '';
    } else if (character === '}') {
      declaration();
      blocks.pop();
    } else if (character === ';') declaration();
    else buffer += character;
  }
  return keyed(entries);
}

/** Data hooks (with values) and kit classes that one owner's CSS styles. */
export function cssHooks(owner: string, css: string): { hooks: string[]; classes: string[] } {
  const selectors = withoutComments(css);
  return {
    hooks: sorted(
      [...selectors.matchAll(/\[(data-[a-z-]+)(?:="([^"]*)")?\]/g)].flatMap((match) =>
        match[2] === undefined ? [`${owner} styles ${match[1]}`] : [`${owner} styles ${match[1]}`, `${owner} styles ${match[1]}="${match[2]}"`],
      ),
    ),
    classes: sorted([...selectors.matchAll(/\.(kit-[a-z0-9_-]+)/g)].map((match) => match[1]!)),
  };
}

/** The string values an expression can take, or undefined when its type is not a union of string literals. */
export type ValuesOf = (expression: ts.Expression) => string[] | undefined;

export function literalValues(checker: ts.TypeChecker): ValuesOf {
  return (expression) => {
    const type = checker.getNonNullableType(checker.getTypeAtLocation(expression));
    const members = type.isUnion() ? type.types : [type];
    return members.every((member) => member.isStringLiteral()) ? members.map((member) => (member as ts.StringLiteralType).value) : undefined;
  };
}

/**
 * Per component file: the data attributes it writes with every value they can take (from the prop
 * types; the expression text when that is not a literal union), its kit classes and its prop defaults.
 */
export function componentContract(
  owner: string,
  source: ts.SourceFile,
  valuesOf: ValuesOf,
): { hooks: string[]; classes: string[]; defaults: string[] } {
  const hooks: string[] = [];
  const defaults: [string, string][] = [];
  const publicNames = compoundNames(source);
  const visit = (node: ts.Node, component: string | undefined) => {
    if (ts.isFunctionDeclaration(node) && node.name) {
      const exported = node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      const name = publicNames.get(node.name.text) ?? (exported ? node.name.text : undefined);
      if (name) component = name;
    }
    if (ts.isJsxAttribute(node) && node.name.getText().startsWith('data-')) {
      const attribute = `${owner} emits ${node.name.getText()}`;
      const initializer = node.initializer;
      if (!initializer) hooks.push(attribute);
      else if (ts.isStringLiteral(initializer)) hooks.push(`${attribute}="${initializer.text}"`);
      else if (ts.isJsxExpression(initializer) && initializer.expression) {
        const values = valuesOf(initializer.expression);
        if (values) hooks.push(attribute, ...values.map((value) => `${attribute}="${value}"`));
        else hooks.push(`${attribute}={${oneLine(initializer.expression.getText())}}`);
      }
    }
    if (component && ts.isBindingElement(node) && node.initializer && ts.isObjectBindingPattern(node.parent)) {
      const prop = (node.propertyName ?? node.name).getText();
      defaults.push([`${component}.${prop}`, oneLine(node.initializer.getText())]);
    }
    ts.forEachChild(node, (child) => visit(child, component));
  };
  visit(source, undefined);
  return {
    hooks: sorted(hooks),
    classes: sorted([...source.text.matchAll(/['"](kit-[a-z0-9_-]+)['"]/g)].map((match) => match[1]!)),
    defaults: keyed(defaults),
  };
}

/**
 * Public names of the parts of compound components: `export const Menu = Object.assign(MenuRoot,
 * { Item })` names `MenuRoot` "Menu" and `Item` "Menu.Item".
 */
function compoundNames(source: ts.SourceFile): Map<string, string> {
  const names = new Map<string, string>();
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement) || !statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const call = declaration.initializer;
      if (!ts.isIdentifier(declaration.name) || !call || !ts.isCallExpression(call) || call.expression.getText() !== 'Object.assign') continue;
      const [root, parts] = call.arguments;
      const name = declaration.name.text;
      if (root && ts.isIdentifier(root)) names.set(root.text, name);
      if (parts && ts.isObjectLiteralExpression(parts)) {
        for (const part of parts.properties) {
          if (ts.isShorthandPropertyAssignment(part)) names.set(part.name.text, `${name}.${part.name.text}`);
          else if (ts.isPropertyAssignment(part) && ts.isIdentifier(part.initializer)) names.set(part.initializer.text, `${name}.${part.name.getText()}`);
        }
      }
    }
  }
  return names;
}

function componentFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'stories' || entry.name === 'tokens' ? [] : componentFiles(path);
    return /\.tsx$/.test(entry.name) && !/\.(test|stories)\.tsx$/.test(entry.name) ? [path] : [];
  });
}

/** Every `exports` mapping, condition by condition, with its target. */
function entryMappings(exports: unknown, path: string[] = []): string[] {
  if (typeof exports === 'string') return [`${path.join(' ')}\t${exports}`];
  if (exports && typeof exports === 'object') {
    return Object.entries(exports).flatMap(([key, value]) => entryMappings(value, [...path, key]));
  }
  return [`${path.join(' ')}\t${JSON.stringify(exports)}`];
}

type Manifest = {
  exports?: Record<string, unknown>;
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

export function readContract(root: string): Contract {
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as Manifest;
  const entries = entryPoints(root, manifest.exports ?? {});
  const files = componentFiles(join(root, 'src'));
  const built = program(root, [...new Set([...entries.map((entry) => entry.source), ...files])]);
  const valuesOf = literalValues(built.getTypeChecker());
  const css = shippedCss(join(root, 'src/styles.css'));
  const styled = css.map(({ owner, css: text }) => cssHooks(owner === 'tokens' ? 'theme' : owner, text));
  const components = files.map((file) => {
    const source = built.getSourceFile(resolve(file));
    if (!source) throw new Error(`contract: cannot read ${relative(root, file)}`);
    return componentContract(basename(file, '.tsx'), source, valuesOf);
  });
  const declarations = new Map<string, string>();
  built.emit(undefined, (file, text) => declarations.set(resolve(file), text));
  const packageLines = sorted([
    ...entryMappings(manifest.exports ?? {}).map((line) => `entry ${line}`),
    ...Object.entries(manifest.peerDependencies ?? {}).map(([name, range]) => `peer ${name}\t${range}`),
    ...Object.entries(manifest.dependencies ?? {}).map(([name, version]) => {
      if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`contract: pin ${name} to an exact version, not "${version}"`);
      return `dependency ${name}\t${version}`;
    }),
  ]);
  const apiLines = api(root, built, entries, declarations);
  // Only the declaration files api.txt covers: those the type entries reach.
  const reached = declarationFilesOf(apiLines);
  const src = resolve(root, 'src');
  const emitted: DeclarationFiles = new Map(
    [...declarations].map(([file, text]) => [relative(src, file).split('\\').join('/'), text] as const).filter(([file]) => reached.has(file)),
  );
  const structure = readStructure(root, emitted, typeEntriesOf(packageLines));
  if (structure.broken.length > 0) throw new Error(`contract: the emitted declarations do not type-check: ${structure.broken.join(', ')}`);
  return {
    'api.txt': apiLines,
    'api-shapes.txt': structure.shapes,
    'open-unions.txt': structure.openUnions,
    'token-values.txt': tokenValues(css.map((part) => part.css).join('\n')),
    'data-hooks.txt': sorted([...styled, ...components].flatMap((part) => part.hooks)),
    'classes.txt': sorted([...styled, ...components].flatMap((part) => part.classes)),
    'defaults.txt': sorted(components.flatMap((part) => part.defaults)),
    'presets.txt': sorted(
      readdirSync(join(root, 'tokens/presets'))
        .filter((file) => file.endsWith('.json'))
        .map((file) => basename(file, '.json')),
    ),
    'package.txt': packageLines,
  };
}
