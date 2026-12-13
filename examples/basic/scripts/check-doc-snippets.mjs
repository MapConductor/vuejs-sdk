// Type-checks the "Code example" shown on every sample page.
//
// The docs component assembles each page's snippet into a complete single-file
// component (src/samples/documentation/index.ts). This writes those components
// out as real .vue files and runs vue-tsc on them, so a snippet that would not
// compile in a reader's project fails here.
//
//   node scripts/check-doc-snippets.mjs            every page with MapLibre,
//                                                  and every provider on two pages
//   node scripts/check-doc-snippets.mjs --all      every page with every provider
//   node scripts/check-doc-snippets.mjs marker     only the named pages (MapLibre)
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// One directory per run, so several runs can go at once.
const outDir = join(root, '.doc-check', `run-${process.pid}`);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const bundle = join(outDir, 'documentation.mjs');
await build({
  entryPoints: [join(root, 'src/samples/documentation/index.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: bundle,
  logLevel: 'error',
});
const { DOCUMENTED_PAGES, getSampleDocumentation } = await import(pathToFileURL(bundle).href);
const providersBundle = join(outDir, 'providers.mjs');
await build({
  entryPoints: [join(root, 'src/samples/sampleDocumentationProviders.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: providersBundle,
  logLevel: 'error',
});
const { DOCUMENTATION_PROVIDERS } = await import(pathToFileURL(providersBundle).href);

const args = process.argv.slice(2);
const all = args.includes('--all');
const named = args.filter(arg => !arg.startsWith('--'));
const pages = named.length > 0 ? named : DOCUMENTED_PAGES;

const cases = [];
for (const page of pages) {
  const providers = all ? DOCUMENTATION_PROVIDERS : ['maplibre'];
  for (const provider of providers) cases.push([page, provider]);
}
if (!all && named.length === 0) {
  // Provider setup differs per provider (options, HERE's platform, Google's
  // map-id); two pages are enough to cover it.
  for (const page of ['map', 'marker']) {
    for (const provider of DOCUMENTATION_PROVIDERS) {
      if (provider !== 'maplibre') cases.push([page, provider]);
    }
  }
}

const files = [];
for (const [page, provider] of cases) {
  const { code } = getSampleDocumentation(page, provider, 'en');
  const file = `${page}__${provider}.vue`;
  writeFileSync(join(outDir, file), `${code}\n`);
  files.push(file);
}
writeFileSync(join(outDir, 'tsconfig.json'), JSON.stringify({
  extends: '../../tsconfig.json',
  compilerOptions: { noUnusedLocals: true },
  include: ['*.vue', '../../src/env.d.ts'],
}, null, 2));

console.log(`checking ${files.length} snippets (${pages.length} pages) in ${outDir}`);
try {
  execFileSync('npx', ['vue-tsc', '--noEmit', '-p', join(outDir, 'tsconfig.json')], {
    cwd: root,
    stdio: 'inherit',
  });
  console.log('ok');
} catch {
  process.exitCode = 1;
}
