import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import ts from 'typescript';

const componentPath = path.resolve(
  'src',
  'components',
  'experiments',
  'LightSystemsShowcase.tsx'
);
const componentText = fs.readFileSync(componentPath, 'utf8');
const sourceFile = ts.createSourceFile(
  componentPath,
  componentText,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX
);
let template;

function findTemplate(node) {
  if (
    ts.isVariableDeclaration(node) &&
    ts.isIdentifier(node.name) &&
    node.name.text === 'reusableGlassPrimitiveCode'
  ) {
    template = node.initializer;
  }
  ts.forEachChild(node, findTemplate);
}

findTemplate(sourceFile);
if (!template || !ts.isTemplateExpression(template)) {
  throw new Error('Could not find the generated LiquidGlassCard template.');
}

const sampleTokens = {
  surface: '#EAE8E1',
  border: '#D2CFC5',
  ink: '#1A1A18',
};
let generatedSource = template.head.text;

for (const span of template.templateSpans) {
  const expression = span.expression;
  if (
    !ts.isPropertyAccessExpression(expression) ||
    expression.expression.getText(sourceFile) !== 'selected' ||
    !(expression.name.text in sampleTokens)
  ) {
    throw new Error(
      `Unexpected integration-template expression: ${expression.getText(sourceFile)}`
    );
  }
  generatedSource += sampleTokens[expression.name.text] + span.literal.text;
}

const configPath = ts.findConfigFile(
  process.cwd(),
  ts.sys.fileExists,
  'tsconfig.json'
);
if (!configPath) throw new Error('Could not find tsconfig.json.');

const config = ts.readConfigFile(configPath, ts.sys.readFile);
if (config.error) {
  throw new Error(
    ts.flattenDiagnosticMessageText(config.error.messageText, '\n')
  );
}

const parsedConfig = ts.parseJsonConfigFileContent(
  config.config,
  ts.sys,
  path.dirname(configPath)
);
const options = {
  ...parsedConfig.options,
  noEmit: true,
  incremental: false,
  tsBuildInfoFile: undefined,
};
const virtualPath = path.resolve(
  'src',
  'components',
  'experiments',
  '__generated_integration_check__.tsx'
);
const host = ts.createCompilerHost(options);
const originalFileExists = host.fileExists.bind(host);
const originalReadFile = host.readFile.bind(host);
const originalGetSourceFile = host.getSourceFile.bind(host);
const isVirtualFile = (fileName) =>
  path.resolve(fileName).toLowerCase() === virtualPath.toLowerCase();

host.fileExists = (fileName) =>
  isVirtualFile(fileName) || originalFileExists(fileName);
host.readFile = (fileName) =>
  isVirtualFile(fileName) ? generatedSource : originalReadFile(fileName);
host.getSourceFile = (
  fileName,
  languageVersion,
  onError,
  shouldCreateNewSourceFile
) =>
  isVirtualFile(fileName)
    ? ts.createSourceFile(
        fileName,
        generatedSource,
        languageVersion,
        true,
        ts.ScriptKind.TSX
      )
    : originalGetSourceFile(
        fileName,
        languageVersion,
        onError,
        shouldCreateNewSourceFile
      );

const program = ts.createProgram([virtualPath], options, host);
const diagnostics = ts.getPreEmitDiagnostics(program);
if (diagnostics.length > 0) {
  console.error(
    ts.formatDiagnosticsWithColorAndContext(diagnostics, {
      getCurrentDirectory: ts.sys.getCurrentDirectory,
      getCanonicalFileName: (fileName) => fileName,
      getNewLine: () => '\n',
    })
  );
  process.exitCode = 1;
} else {
  console.log('Generated LiquidGlassCard snippet type-check passed.');
}

assert.match(generatedSource, /var\(--glass-surface,/);
assert.match(generatedSource, /color-mix\(in srgb,/);
assert.match(componentText, /--glass-canvas: \$\{selected\.canvas\}/);
assert.match(componentText, /--glass-accent-ink: \$\{selected\.accentInk\}/);

const clipboardSource = fs.readFileSync(
  path.resolve(
    'src',
    'components',
    'experiments',
    'light-systems',
    'clipboard.ts'
  ),
  'utf8'
);
const clipboardJavaScript = ts.transpileModule(clipboardSource, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const clipboardModule = { exports: {} };
new Function('module', 'exports', clipboardJavaScript)(
  clipboardModule,
  clipboardModule.exports
);
const { copyToClipboard } = clipboardModule.exports;
let copiedText = '';
await copyToClipboard('glass-template', {
  writeText: async (text) => {
    copiedText = text;
  },
});
if (copiedText !== 'glass-template') {
  throw new Error('Clipboard helper did not write the requested text.');
}

let rejectionWasPropagated = false;
try {
  await copyToClipboard('glass-template', {
    writeText: async () => {
      throw new Error('Permission denied');
    },
  });
} catch {
  rejectionWasPropagated = true;
}
if (!rejectionWasPropagated) {
  throw new Error('Clipboard helper swallowed a failed clipboard write.');
}

let unavailableWasReported = false;
try {
  await copyToClipboard('glass-template', undefined);
} catch {
  unavailableWasReported = true;
}
if (!unavailableWasReported) {
  throw new Error('Clipboard helper did not report unavailable clipboard access.');
}
console.log('Clipboard success and failure behavior passed.');

const colorSource = fs.readFileSync(
  path.resolve(
    'src',
    'components',
    'experiments',
    'light-systems',
    'color-utils.ts'
  ),
  'utf8'
);
const colorJavaScript = ts.transpileModule(colorSource, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const colorModule = { exports: {} };
new Function('module', 'exports', colorJavaScript)(
  colorModule,
  colorModule.exports
);
const { normalizeHexColor } = colorModule.exports;
assert.equal(normalizeHexColor('#2563eb'), '#2563EB');
assert.equal(normalizeHexColor('abcdef'), '#ABCDEF');
assert.equal(normalizeHexColor(' #00A4FF '), '#00A4FF');
assert.equal(normalizeHexColor('#12345'), null);
assert.equal(normalizeHexColor('#12G456'), null);
assert.equal(normalizeHexColor('##123456'), null);
console.log('Custom HEX normalization tests passed.');
