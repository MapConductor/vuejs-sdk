import { createSSRApp } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { createMemoryHistory } from 'vue-router';
import SampleApp from './SampleApp.vue';
import { createAppRouter } from './router';
import { MAP_PROVIDERS, providerPath } from './app/appRouting';
import { getLanguageFromPath } from './samples/i18n';
import {
  DEFAULT_SAMPLE_PAGE,
  SAMPLE_PAGES,
  SUPPORTED_LANGUAGES,
  type SupportedLanguage,
} from './samples/sampleRegistry';
import { getVueSamplePageMetadata } from './samples/vueMetadata';

// The React example's entry-server.tsx: what scripts/generate-static.mjs renders.
// Only the crawlable frame of SampleApp is rendered (no maps: see SampleApp.vue),
// so nothing here loads a provider package.

export interface RenderedPage {
  /** The app's markup, to go inside <div id="app">. */
  html: string;
  /** The path the router ended on, after its redirects (main.ts hydrates only there). */
  path: string;
  title: string;
  description: string;
  language: SupportedLanguage;
}

export async function render(url: string): Promise<RenderedPage> {
  const router = createAppRouter(createMemoryHistory());
  const app = createSSRApp(SampleApp).use(router);
  await router.push(url);
  await router.isReady();
  const path = router.currentRoute.value.fullPath;
  const html = await renderToString(app);
  return { html, path, ...getDocumentMetadata(path) };
}

export function getDocumentMetadata(url: string): {
  title: string;
  description: string;
  language: SupportedLanguage;
} {
  const pathname = new URL(url, 'http://localhost').pathname;
  const [providerPath = 'maplibre', pagePath = DEFAULT_SAMPLE_PAGE] = pathname
    .split('/')
    .filter(Boolean);
  const isCameraSync = providerPath === 'camera-sync';
  const provider = isCameraSync ? 'camera-sync' : providerPath;
  const page = isCameraSync ? 'camera-sync' : pagePath;
  const language = getLanguageFromPath(pathname);
  return { ...getVueSamplePageMetadata(page, provider, language), language };
}

/** The same list as the React example's getStaticPaths(). */
export function getStaticPaths(): string[] {
  const languages: readonly SupportedLanguage[] = SUPPORTED_LANGUAGES;
  // Every provider's pages are prerendered: a path without its own file falls
  // back to /index.html (the MapLibre page), which main.ts then renders afresh
  // instead of hydrating.
  const providerPages = SAMPLE_PAGES
    .filter(page => page.id !== 'camera-sync')
    .flatMap(page => {
      const paths = new Set(MAP_PROVIDERS.map(provider => providerPath(provider, page.id)));
      return [...paths].flatMap(path => languages.map(language => `/${path}/${page.id}/${language}`));
    });
  return [
    ...providerPages,
    ...languages.map(language => `/camera-sync/${language}`),
  ];
}
