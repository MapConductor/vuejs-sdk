import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import vue from '@vitejs/plugin-vue';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cesiumDefine, cesiumStaticAssets } from './vite.cesium';
// Copied from the React example: the sample app keeps a MapLibre map and a Mapbox
// map alive on the same page (SingletonMaps), and both register constructors
// under the same private key. Demo only.
import { isolateMapLibreRegistry } from './scripts/vite-maplibre-registry.mjs';

// The tile Service Worker of js-sdk-core (drawing markers / polylines / circles
// as raster tiles), served at /tile-sw.js as in the React example.
function mapconductorTileServiceWorker(): Plugin {
  const tileServiceWorkerPath = resolve(__dirname, '../../js-sdk-core/src/tileserver/tile-sw.js');

  return {
    name: 'mapconductor-tile-service-worker',
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/tile-sw.js', (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          next();
          return;
        }
        res.setHeader('Content-Type', 'application/javascript');
        res.end(readFileSync(tileServiceWorkerPath, 'utf-8'));
      });
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'tile-sw.js',
        source: readFileSync(tileServiceWorkerPath, 'utf-8'),
      });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  // Same as the React example: the deploy path (VITE_BASE_PATH, '/' by default).
  base: process.env.VITE_BASE_PATH ?? '/',
  // The server build (entry-server.ts, for the static pages) ships no assets.
  plugins: [
    isolateMapLibreRegistry(),
    vue(),
    ...(isSsrBuild ? [] : [cesiumStaticAssets(), mapconductorTileServiceWorker()]),
  ],
  // Cesium finds its workers and assets through CESIUM_BASE_URL.
  define: { ...cesiumDefine },
  worker: { format: 'es' },
  resolve: {
    dedupe: ['vue', '@mapconductor/js-sdk-core'],
  },
  server: { port: 5174 },
  // scripts/generate-static.mjs reads the manifest to link the sample app's
  // stylesheets into the pre-rendered pages.
  build: { manifest: !isSsrBuild, copyPublicDir: !isSsrBuild },
}));
