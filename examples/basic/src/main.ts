import { createApp, createSSRApp } from 'vue';
import { createWebHistory } from 'vue-router';

// Two apps in one entry:
// - `?provider=<id>`: the one-page provider demos (App.vue, src/providers/<id>.vue)
//   that scripts/smoke-*.mjs drive. Client only.
// - otherwise: the port of the React example app (SampleApp.vue, vue-router).
//   `npm run build` pre-renders it (entry-server.ts, scripts/generate-static.mjs);
//   a pre-rendered page is hydrated, as React's main.tsx does with hydrateRoot.
// Each loads its own global stylesheet, so they do not see each other's CSS.
async function start() {
  const container = document.getElementById('app')!;
  if (new URLSearchParams(location.search).has('provider')) {
    // A pre-rendered page holds the sample app's markup and stylesheets
    // (generate-static.mjs marks those): drop both, the demo replaces them.
    document.querySelectorAll('link[data-sample-app-css]').forEach(link => link.remove());
    container.textContent = '';
    await import('./style.css');
    const { default: App } = await import('./App.vue');
    createApp(App).mount(container);
    return;
  }
  await Promise.all([import('./index.css'), import('./app.css')]);
  const [{ default: SampleApp }, { createAppRouter }] = await Promise.all([
    import('./SampleApp.vue'),
    import('./router'),
  ]);
  const history = createWebHistory(import.meta.env.BASE_URL);
  const router = createAppRouter(history);
  // The initial navigation app.use(router) would start, done first so that
  // the route (redirects resolved) is known before choosing how to mount.
  await router.push(history.location);
  // Hydrate only markup rendered for this very route (after redirects). The
  // host falls back to /index.html (the MapLibre Store Map) for paths that
  // have no file of their own, e.g. /hello-map/en; that markup is replaced.
  // A trailing slash (`/leaflet/circle/ja/`) is the same route.
  const withoutSlash = (path: string | undefined) => path?.replace(/(.)\/$/, '$1');
  const hydrate = container.hasChildNodes()
    && withoutSlash(container.dataset.prerendered) === withoutSlash(router.currentRoute.value.fullPath);
  if (!hydrate) container.textContent = '';
  (hydrate ? createSSRApp : createApp)(SampleApp).use(router).mount(container);
}

void start();
