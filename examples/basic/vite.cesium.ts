import type { Plugin, UserConfig } from 'vite';
import { cpSync, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

// Cesium loads its workers, assets and widget images at run time from
// `CESIUM_BASE_URL`, which no bundler resolves on its own. Same as the React
// example's vite.config.ts: serve node_modules/cesium/Build/Cesium at
// `<base>cesiumStatic/` in dev, copy it into the build output, and define the
// global. Use from vite.config.ts:
//
//   import { cesiumDefine, cesiumStaticAssets } from './vite.cesium';
//   export default defineConfig({
//     define: { ...cesiumDefine },
//     plugins: [vue(), cesiumStaticAssets()],
//   });

const cesiumSource = resolve(__dirname, '../../node_modules/cesium/Build/Cesium');
const basePath = process.env.VITE_BASE_PATH ?? '/';
const cesiumStaticPath = `${basePath.endsWith('/') ? basePath : `${basePath}/`}cesiumStatic/`;

/** The `define` entry Cesium reads to find its static files. */
export const cesiumDefine: NonNullable<UserConfig['define']> = {
  CESIUM_BASE_URL: JSON.stringify(cesiumStaticPath),
};

export function cesiumStaticAssets(): Plugin {
  return {
    name: 'cesium-static-assets',
    configureServer(server) {
      server.middlewares.use(cesiumStaticPath, (req, res, next) => {
        const relativePath = decodeURIComponent((req.url ?? '/').split('?')[0]).replace(/^\/+/, '');
        const filePath = resolve(cesiumSource, relativePath);
        if (!filePath.startsWith(`${cesiumSource}/`) || !existsSync(filePath) || !statSync(filePath).isFile()) {
          next();
          return;
        }
        const contentTypes: Record<string, string> = {
          '.css': 'text/css',
          '.gif': 'image/gif',
          '.jpg': 'image/jpeg',
          '.js': 'text/javascript',
          '.json': 'application/json',
          '.png': 'image/png',
          '.svg': 'image/svg+xml',
          '.wasm': 'application/wasm',
          '.webp': 'image/webp',
        };
        res.setHeader('Content-Type', contentTypes[extname(filePath)] ?? 'application/octet-stream');
        res.end(readFileSync(filePath));
      });
    },
    writeBundle(options) {
      if (!options.dir) return;
      for (const directory of ['Assets', 'ThirdParty', 'Workers', 'Widgets']) {
        cpSync(join(cesiumSource, directory), join(options.dir, 'cesiumStatic', directory), { recursive: true });
      }
    },
  };
}
