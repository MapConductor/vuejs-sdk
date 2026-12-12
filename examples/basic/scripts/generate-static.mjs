import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Port of the React example's scripts/generate-static.mjs: writes
// dist/<path>/index.html for every path of getStaticPaths(), plus dist/index.html
// (the MapLibre Store Map), from the client build's index.html and the server
// build (dist/server/entry-server.js). Run by `npm run build`.

const root = resolve(dirname(new URL(import.meta.url).pathname), '..');
const outputRoot = resolve(root, 'dist');
// dist/index.html is overwritten below, so the client build's version is kept
// next to its manifest: running this again (without a client build) reuses it.
const templatePath = resolve(outputRoot, '.vite/index.template.html');
if (!existsSync(templatePath)) {
  const built = await readFile(resolve(outputRoot, 'index.html'), 'utf8');
  if (built.includes('data-prerendered=')) throw new Error('generate-static: dist/index.html is already rendered; run `npm run build`');
  await writeFile(templatePath, built);
}
const template = await readFile(templatePath, 'utf8');
const manifest = JSON.parse(await readFile(resolve(outputRoot, '.vite/manifest.json'), 'utf8'));
const { render, getStaticPaths } = await import(
  pathToFileURL(resolve(outputRoot, 'server/entry-server.js')).href,
);
const base = process.env.VITE_BASE_PATH ?? '/';
const basePrefix = base.endsWith('/') ? base : `${base}/`;
const sampleAppCss = stylesheetLinks(['src/index.css', 'src/app.css']);

const paths = getStaticPaths();
for (const pathname of paths) {
  const html = await renderDocument(pathname);
  const directory = resolve(outputRoot, pathname.slice(1));
  await mkdir(directory, { recursive: true });
  await writeFile(resolve(directory, 'index.html'), html);
}

const defaultPath = '/maplibre/map/en';
await writeFile(resolve(outputRoot, 'index.html'), await renderDocument(defaultPath));
console.log(`generate-static: ${paths.length + 1} pages`);

async function renderDocument(pathname) {
  const page = await render(pathname);
  return template
    .replace(/<html lang="[^"]*">/, `<html lang="${page.language}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace('</head>', `${sampleAppCss}<meta name="description" content="${escapeHtml(page.description)}" /></head>`)
    .replace(
      '<div id="app"></div>',
      `<div id="app" data-prerendered="${escapeHtml(page.path)}">${page.html}</div>`,
    );
}

// main.ts imports the sample app's stylesheets dynamically (the ?provider demos
// use another one), so the built index.html does not link them. Link them in
// the pre-rendered pages so the server markup is styled before the script
// runs; main.ts removes them (data-sample-app-css) for a ?provider demo.
function stylesheetLinks(sources) {
  const files = new Set();
  for (const source of sources) {
    const entry = manifest[source];
    if (!entry) throw new Error(`generate-static: ${source} is not in the build manifest`);
    if (entry.file.endsWith('.css')) files.add(entry.file);
    for (const css of entry.css ?? []) files.add(css);
  }
  return [...files]
    .map(file => `<link rel="stylesheet" crossorigin href="${basePrefix}${file}" data-sample-app-css>`)
    .join('');
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[character]));
}
