import { createRouter, type RouteComponent, type RouteRecordRaw, type RouterHistory } from 'vue-router';
import { DEFAULT_SAMPLE_PAGE, isSupportedLanguage } from './samples/sampleRegistry';
import { sampleRedirect } from './app/appRouting';

// The server renders only the crawlable frame (SampleApp.vue shows the routes
// once mounted, as the React example's App.tsx does with ClientMapRoutes), so
// the route components are never rendered there. They are stubs in the server
// build: the real ones import the provider packages, which touch browser
// globals when evaluated. `import.meta.env.SSR` is a build-time constant, so
// the dynamic imports below are not even part of the server bundle.
const serverStub: RouteComponent = { render: () => null };
const page = (load: () => Promise<{ default: RouteComponent }>): RouteComponent | (() => Promise<{ default: RouteComponent }>) =>
  (import.meta.env.SSR ? serverStub : load);

// The routes of the React example's ClientMapRoutes.tsx, same paths and the same
// redirects. React redirects by rendering <Navigate>; here the redirects are
// `redirect` entries and the guard on the page route.
const routes: RouteRecordRaw[] = [
  { path: '/', redirect: `/maplibre/${DEFAULT_SAMPLE_PAGE}/en` },
  { path: '/camera-sync', redirect: '/camera-sync/en' },
  {
    path: '/camera-sync/:language',
    component: page(() => import('./pages/map/camerasync/CameraSyncPage.vue')),
    beforeEnter: to => (isSupportedLanguage(String(to.params.language)) ? true : '/camera-sync/en'),
  },
  { path: '/hello-map', redirect: '/hello-map/en' },
  {
    path: '/hello-map/:language',
    component: page(() => import('./pages/hellomap/HelloMapTutorialPage.vue')),
    beforeEnter: to => (isSupportedLanguage(String(to.params.language)) ? true : '/hello-map/en'),
  },
  { path: '/:provider', redirect: to => `/${String(to.params.provider)}/${DEFAULT_SAMPLE_PAGE}/en` },
  { path: '/:provider/:page', redirect: to => `/${String(to.params.provider)}/${String(to.params.page)}/en` },
  {
    path: '/:provider/:page/:language',
    // One record for every provider page: switching provider or page reuses
    // ProviderPageRoute, which swaps only the page component (as React does).
    component: page(() => import('./app/ProviderPageRoute.vue')),
    beforeEnter: to => sampleRedirect(String(to.params.provider), String(to.params.page), String(to.params.language)) ?? true,
  },
];

// One router per app: the client makes one with web history, the static
// generator (entry-server.ts) one with memory history per rendered path.
export function createAppRouter(history: RouterHistory) {
  const router = createRouter({ history, routes });
  // beforeEnter does not run again when only the params change (e.g. a page
  // switch on the same record), so validate those too.
  router.beforeEach((to, from) => {
    if (to.matched[0]?.path !== '/:provider/:page/:language' || to.matched[0] !== from.matched[0]) return true;
    return sampleRedirect(String(to.params.provider), String(to.params.page), String(to.params.language)) ?? true;
  });
  return router;
}
