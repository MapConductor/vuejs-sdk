import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { cesiumDefine, cesiumStaticAssets } from './vite.cesium';

export default defineConfig({
  plugins: [vue(), cesiumStaticAssets()],
  // Cesium finds its workers and assets through CESIUM_BASE_URL.
  define: { ...cesiumDefine },
  server: { port: 5174 },
});
