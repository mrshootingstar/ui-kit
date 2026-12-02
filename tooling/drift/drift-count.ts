import ts from 'typescript';

export const rawTags = ['button', 'input', 'select', 'textarea'] as const;
export const categories = [...rawTags, 'non-kit-control-imports', 'legacy-imports'] as const;
export type Category = (typeof categories)[number];
export type Drift = Record<Category, number>;
export type SourceFile = { fileName: string; text: string };

/** Control component names; an import counts when its name is one of these or ends with one (M3Button). */
export const defaultControls = [
  'Button', 'IconButton', 'TextField', 'TextArea', 'Input', 'Select', 'Checkbox', 'Radio',
  'RadioGroup', 'Switch', 'Slider', 'ToggleButton', 'ComboBox', 'SearchField', 'NumberField',
  'Chip', 'Menu', 'MenuItem', 'ListBox',
] as const;

/** The kit's own modules: `ui-kit` or a scoped `@scope/ui-kit`, with any subpath (`/core`, `/headless`). */
export const isKitModule = (specifier: string) => /^(@[^/]+\/)?ui-kit(\/.*)?$/.test(specifier);
const isRawTag = (name: string): name is (typeof rawTags)[number] => (rawTags as readonly string[]).includes(name);
const matches = (name: string, list: readonly string[]) => list.some((entry) => name === entry || name.endsWith(entry));

function scriptKind(fileName: string) {
  if (fileName.endsWith('.tsx')) return ts.ScriptKind.TSX;
  if (fileName.endsWith('.jsx')) return ts.ScriptKind.JSX;
  if (/\.[cm]?js$/.test(fileName)) return ts.ScriptKind.JSX;
  return ts.ScriptKind.TS;
}

function importedNames(node: ts.ImportDeclaration): string[] {
  const clause = node.importClause;
  if (!clause || clause.isTypeOnly) return [];
  const names = clause.name ? [clause.name.text] : [];
  const bindings = clause.namedBindings;
  if (bindings && ts.isNamedImports(bindings)) {
    for (const element of bindings.elements) {
      if (!element.isTypeOnly) names.push((element.propertyName ?? element.name).text);
    }
  }
  return names;
}

function createdTag(node: ts.CallExpression): string | undefined {
  const callee = node.expression;
  const name = ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : '';
  const [first] = node.arguments;
  return name === 'createElement' && first && ts.isStringLiteralLike(first) ? first.text : undefined;
}

/**
 * Counts raw form controls (JSX or createElement) and control components imported from
 * anywhere but the kit. Comments and strings never count: this walks the TypeScript AST.
 */
export function countDrift(files: readonly SourceFile[], legacy: readonly string[] = []): Drift {
  const drift = Object.fromEntries(categories.map((category) => [category, 0])) as Drift;
  for (const { fileName, text } of files) {
    const source = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, false, scriptKind(fileName));
    const visit = (node: ts.Node): void => {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName.getText(source);
        if (isRawTag(tag)) drift[tag] += 1;
      } else if (ts.isCallExpression(node)) {
        const tag = createdTag(node);
        if (tag && isRawTag(tag)) drift[tag] += 1;
      } else if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        if (!isKitModule(node.moduleSpecifier.text)) {
          for (const name of importedNames(node)) {
            if (matches(name, legacy)) drift['legacy-imports'] += 1;
            else if (matches(name, defaultControls)) drift['non-kit-control-imports'] += 1;
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return drift;
}

/** Parses a legacy-names file: one name per line, `#` starts a comment. */
export function parseLegacyList(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.replace(/#.*/, '').trim())
    .filter(Boolean);
}
