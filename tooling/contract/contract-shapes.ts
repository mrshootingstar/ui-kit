/**
 * The structure behind api.txt, read by the compiler from the emitted declaration files: for every declaration
 * and type-entry export the kit itself declares, its members (optionality, readonly, resolved types), union
 * members, signatures, and which object types are component input props. The bump classifier
 * (contract-classify.ts) proves additive changes with it; a line without structure always counts as breaking.
 */
import { join, posix, relative, sep } from 'node:path';
import ts from 'typescript';
import type { Shape, TypeShape } from './contract-classify.ts';

/** Emitted declaration files by path relative to `src/` (such as `components/Chip/Chip.d.ts`). */
export type DeclarationFiles = Map<string, string>;

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
const printer = ts.createPrinter({ removeComments: true });
const blank = ts.createSourceFile('type.ts', '', ts.ScriptTarget.Latest);
const printSynthesized = (node: ts.Node) => oneLine(printer.printNode(ts.EmitHint.Unspecified, node, blank));

/** Sorted union and intersection members, and parameter names erased: names are not part of a type. */
const canonical: ts.TransformerFactory<ts.Node> = (context) => (root) => {
  const sortedMembers = (types: readonly ts.TypeNode[]) =>
    context.factory.createNodeArray([...types].sort((a, b) => printSynthesized(a).localeCompare(printSynthesized(b))));
  const visit = (node: ts.Node): ts.Node => {
    const child = ts.visitEachChild(node, visit, context);
    if (ts.isUnionTypeNode(child)) return context.factory.updateUnionTypeNode(child, sortedMembers(child.types));
    if (ts.isIntersectionTypeNode(child)) return context.factory.updateIntersectionTypeNode(child, sortedMembers(child.types));
    if (ts.isParameter(child) && !(ts.isIdentifier(child.name) && child.name.text === 'this')) {
      const { factory } = context;
      return factory.updateParameterDeclaration(child, child.modifiers, child.dotDotDotToken, factory.createIdentifier('_'), child.questionToken, child.type, child.initializer);
    }
    return child;
  };
  return ts.visitNode(root, visit)!;
};

function textOf(checker: ts.TypeChecker, type: ts.Type, enclosing: ts.Node, flags = ts.NodeBuilderFlags.None): string {
  const node = checker.typeToTypeNode(type, enclosing, ts.NodeBuilderFlags.NoTruncation | ts.NodeBuilderFlags.IgnoreErrors | flags);
  if (!node) return checker.typeToString(type, enclosing, ts.TypeFormatFlags.NoTruncation);
  return printSynthesized(ts.transform(node, [canonical]).transformed[0]!).replace(/import\("[^"]*node_modules\/([^"]+)"\)/g, 'import("$1")');
}

/** Mapped-type properties carry readonly in check flags, which the public API does not expose. */
const checkFlags = (ts as unknown as { getCheckFlags?: (symbol: ts.Symbol) => number }).getCheckFlags;
const readonlyCheckFlag = 1 << 3;

function isReadonly(property: ts.Symbol): boolean {
  if (!checkFlags) throw new Error('contract: this TypeScript version does not expose getCheckFlags; readonly cannot be read');
  const declared = (property.declarations ?? []).some((declaration) => ts.getCombinedModifierFlags(declaration) & ts.ModifierFlags.Readonly);
  return declared || (checkFlags(property) & readonlyCheckFlag) !== 0;
}

/** A plain object type: an interface, a type literal, or an intersection of type literals and named types. */
function isPlain(declaration: ts.Declaration): boolean {
  if (ts.isInterfaceDeclaration(declaration)) return true;
  if (!ts.isTypeAliasDeclaration(declaration)) return false;
  const node = declaration.type;
  if (ts.isTypeLiteralNode(node)) return true;
  return ts.isIntersectionTypeNode(node) && node.types.some(ts.isTypeLiteralNode) && node.types.every((part) => ts.isTypeLiteralNode(part) || ts.isTypeReferenceNode(part));
}

type Reader = {
  program: ts.Program;
  checker: ts.TypeChecker;
  /** The api.txt declaration key (`file#name`) of a declaration the kit emits, else undefined. */
  keyOf: (declaration: ts.Declaration) => string | undefined;
  jsxElement: ts.Type | undefined;
};

function typeParameters(symbol: ts.Symbol): string {
  const parameters = (symbol.declarations ?? []).flatMap((declaration) =>
    'typeParameters' in declaration ? [...((declaration.typeParameters as ts.NodeArray<ts.Node> | undefined) ?? [])] : [],
  );
  return [...new Set(parameters.map((parameter) => oneLine(parameter.getText())))].join(', ');
}

/** A call signature that renders: one parameter or more, and an element (or null) back. */
function isComponent(reader: Reader, signature: ts.Signature): boolean {
  const { checker, jsxElement } = reader;
  const returned = checker.getReturnTypeOfSignature(signature);
  if (!jsxElement || signature.parameters.length === 0 || returned.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.Never)) return false;
  return checker.isTypeAssignableTo(checker.getNonNullableType(returned), jsxElement);
}

/** The declaration key of a component's first parameter type, when it is a named kit object type. */
function propsKey(reader: Reader, signature: ts.Signature): string | undefined {
  const { checker } = reader;
  const parameter = signature.parameters[0]!;
  const type = checker.getNonNullableType(checker.getTypeOfSymbol(parameter));
  if (type.isUnion() || !(type.flags & ts.TypeFlags.Object || type.isIntersection())) return undefined;
  const own = type.getSymbol();
  const symbol = type.aliasSymbol ?? (own && own.flags & ts.SymbolFlags.Interface ? own : undefined);
  const declaration = symbol?.declarations?.[0];
  return declaration && reader.keyOf(declaration);
}

/** The props types of the components a value is: its own call signatures and those of its parts (`Group.Tile`). */
function componentProps(reader: Reader, type: ts.Type): string[] {
  const { checker } = reader;
  const own = type.getCallSignatures().filter((signature) => isComponent(reader, signature));
  if (own.length === 0) return [];
  const parts = checker
    .getPropertiesOfType(type)
    .flatMap((part) => checker.getTypeOfSymbol(part).getCallSignatures().filter((signature) => isComponent(reader, signature)));
  return [...new Set([...own, ...parts].map((signature) => propsKey(reader, signature)).filter((key) => key !== undefined))].sort();
}

function typeShape(reader: Reader, symbol: ts.Symbol, props: ReadonlySet<string>): TypeShape {
  const { checker } = reader;
  const declaration = symbol.declarations![0]!;
  const type = checker.getDeclaredTypeOfSymbol(symbol);
  const parameters = typeParameters(symbol);
  const members = type.isUnion() ? type.types : [type];
  if (members.every((member) => member.isStringLiteral())) {
    return { kind: 'union', parameters, literals: members.map((member) => (member as ts.StringLiteralType).value).sort() };
  }
  if (!type.isUnion() && (type.flags & ts.TypeFlags.Object || type.isIntersection())) {
    const signatures = [
      ...checker.getSignaturesOfType(type, ts.SignatureKind.Call).map((signature) => `call ${checker.signatureToString(signature, declaration)}`),
      ...checker.getSignaturesOfType(type, ts.SignatureKind.Construct).map((signature) => `new ${checker.signatureToString(signature, declaration)}`),
      ...checker
        .getIndexInfosOfType(type)
        .map((info) => `${info.isReadonly ? 'readonly ' : ''}[${textOf(checker, info.keyType, declaration)}]: ${textOf(checker, info.type, declaration)}`),
    ].sort();
    return {
      kind: 'object',
      parameters,
      plain: isPlain(declaration),
      props: props.has(reader.keyOf(declaration) ?? ''),
      members: checker
        .getPropertiesOfType(type)
        .filter((property) => !property.name.startsWith('__@'))
        .map((property) => ({
          name: property.name,
          optional: (property.flags & ts.SymbolFlags.Optional) !== 0,
          readonly: isReadonly(property),
          type: textOf(checker, checker.getTypeOfSymbol(property), declaration),
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      signatures,
    };
  }
  return { kind: 'other', parameters, text: textOf(checker, type, declaration, ts.NodeBuilderFlags.InTypeAlias) };
}

function shapeOf(reader: Reader, symbol: ts.Symbol, enclosing: ts.Node, props: ReadonlySet<string>): Shape | undefined {
  const declaration = symbol.declarations?.[0];
  const key = declaration && reader.keyOf(declaration);
  if (!key) return undefined;
  const { checker } = reader;
  const shape: Shape = { declaration: key };
  if (symbol.flags & ts.SymbolFlags.Value) {
    const type = checker.getTypeOfSymbol(symbol);
    shape.value = { parameters: typeParameters(symbol), text: textOf(checker, type, enclosing), components: componentProps(reader, type) };
  }
  if (symbol.flags & ts.SymbolFlags.Type) shape.type = typeShape(reader, symbol, props);
  return shape;
}

/** A program over in-memory declaration files placed under the root, so package imports resolve from its node_modules. */
function declarationProgram(root: string, files: DeclarationFiles): { program: ts.Program; base: string } {
  const base = join(root, '.contract-declarations');
  const virtual = new Map([...files].map(([file, text]) => [join(base, ...file.split('/')), text]));
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    lib: ['lib.es2023.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
  };
  const host = ts.createCompilerHost(options, true);
  const { fileExists, readFile, getSourceFile, directoryExists } = host;
  host.fileExists = (file) => virtual.has(file) || fileExists(file);
  host.readFile = (file) => virtual.get(file) ?? readFile(file);
  host.directoryExists = (dir) => dir === base || dir.startsWith(base + sep) || (directoryExists?.(dir) ?? false);
  host.getSourceFile = (file, language, ...rest) => {
    const text = virtual.get(file);
    return text === undefined ? getSourceFile(file, language, ...rest) : ts.createSourceFile(file, text, language, true);
  };
  return { program: ts.createProgram([...virtual.keys()], options, host), base };
}

function statementSymbols(checker: ts.TypeChecker, statement: ts.Statement): ts.Symbol[] {
  if (ts.isVariableStatement(statement)) {
    const [declaration, ...more] = statement.declarationList.declarations;
    if (!declaration || more.length > 0) return [];
    const symbol = checker.getSymbolAtLocation(declaration.name);
    return symbol ? [symbol] : [];
  }
  const named = 'name' in statement && statement.name && ts.isIdentifier(statement.name as ts.Node);
  if (!named || ts.isModuleDeclaration(statement)) return [];
  const symbol = checker.getSymbolAtLocation(statement.name as ts.Identifier);
  return symbol ? [symbol] : [];
}

/** JSX.Element from the `react` package that the declarations import, if it resolves. */
function jsxElementType(program: ts.Program, checker: ts.TypeChecker, from: string): ts.Type | undefined {
  const resolved = ts.resolveModuleName('react', from, program.getCompilerOptions(), ts.sys).resolvedModule;
  const source = resolved && program.getSourceFile(resolved.resolvedFileName);
  const react = source && checker.getSymbolAtLocation(source);
  const jsx = react && checker.getExportsOfModule(react).find((symbol) => symbol.name === 'JSX');
  const element = jsx && checker.getExportsOfModule(jsx).find((symbol) => symbol.name === 'Element');
  return element && checker.getDeclaredTypeOfSymbol(element);
}

export type Structure = {
  /** api.txt key, tab, the shape as JSON: one line per declaration or type-entry export the kit declares. */
  shapes: string[];
  /** Declaration keys of string-literal unions tagged `@openUnion`. */
  openUnions: string[];
  /** Declaration files with syntax or type errors; their shapes cannot be trusted. */
  broken: string[];
};

/**
 * The structure of the kit's declaration files. `typeEntries` maps each package entry (such as `./core`) to
 * its declaration file relative to `src/`. Keys match api.txt: `file#name` and `entry <entry> types exports <name>`.
 */
export function readStructure(root: string, files: DeclarationFiles, typeEntries: Map<string, string>): Structure {
  const { program, base } = declarationProgram(root, files);
  const checker = program.getTypeChecker();
  const fileOf = (path: string) => {
    const file = relative(base, path).split(sep).join('/');
    return file.startsWith('..') ? undefined : posix.normalize(file);
  };
  const keyOf = (declaration: ts.Declaration) => {
    const file = fileOf(declaration.getSourceFile().fileName);
    const name = ts.getNameOfDeclaration(declaration);
    return file && name && ts.isIdentifier(name) ? `${file}#${name.text}` : undefined;
  };
  const sources = [...files.keys()].map((file) => ({ file, source: program.getSourceFile(join(base, ...file.split('/')))! }));
  const reader: Reader = { program, checker, keyOf, jsxElement: jsxElementType(program, checker, sources[0]?.source.fileName ?? base) };

  const entries = [...typeEntries].map(([entry, file]) => {
    const source = program.getSourceFile(join(base, ...file.split('/')));
    const module = source && checker.getSymbolAtLocation(source);
    if (!source || !module) throw new Error(`contract: no declarations for entry ${entry} (${file})`);
    return { entry, source, exports: checker.getExportsOfModule(module) };
  });
  const resolve = (symbol: ts.Symbol) => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);
  const props = new Set(
    entries.flatMap(({ exports }) =>
      exports.map(resolve).flatMap((symbol) => (symbol.flags & ts.SymbolFlags.Value ? componentProps(reader, checker.getTypeOfSymbol(symbol)) : [])),
    ),
  );

  const shapes: [string, Shape][] = [];
  const openUnions: string[] = [];
  for (const { file, source } of sources) {
    for (const statement of source.statements) {
      for (const symbol of statementSymbols(checker, statement)) {
        const shape = shapeOf(reader, symbol, source, props);
        if (!shape) continue;
        shapes.push([`${file}#${symbol.name}`, shape]);
        if (ts.getJSDocTags(statement).some((tag) => tag.tagName.text === 'openUnion')) {
          if (shape.type?.kind !== 'union') throw new Error(`contract: ${file}#${symbol.name} is tagged @openUnion but is not a union of string literals`);
          openUnions.push(shape.declaration);
        }
      }
    }
  }
  for (const { entry, source, exports } of entries) {
    for (const exported of exports) {
      const shape = shapeOf(reader, resolve(exported), source, props);
      if (shape) shapes.push([`entry ${entry} types exports ${exported.name}`, shape]);
    }
  }
  const broken = sources
    .filter(({ source }) => program.getSyntacticDiagnostics(source).length + program.getSemanticDiagnostics(source).length > 0)
    .map(({ file }) => file);
  return {
    shapes: [...new Map(shapes)].map(([key, shape]) => `${key}\t${JSON.stringify(shape)}`).sort(),
    openUnions: [...new Set(openUnions)].sort(),
    broken: broken.sort(),
  };
}

/** Package entries with a types condition, mapped to their declaration file relative to `src/`, from package.txt. */
export function typeEntriesOf(packageLines: string[]): Map<string, string> {
  const entries = new Map<string, string>();
  for (const line of packageLines) {
    const match = /^entry (\S+) types\t\.\/dist\/types\/(.+\.d\.ts)$/.exec(line);
    if (match) entries.set(match[1]!, match[2]!);
  }
  return entries;
}

/** The declaration files api.txt covers (relative to `src/`), from its `file#name` keys. */
export function declarationFilesOf(apiLines: string[]): Set<string> {
  return new Set(apiLines.map((line) => /^([^#\s]+\.d\.ts)#/.exec(line)?.[1]).filter((file) => file !== undefined));
}
