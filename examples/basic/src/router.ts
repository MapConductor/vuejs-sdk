import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { DEFAULT_SAMPLE_PAGE, isSupportedLanguage } from './samples/sampleRegistry';
import { sampleRedirect } from './app/appRouting';
import ProviderPageRoute from './app/ProviderPageRoute.vue';

// The routes of the React example's ClientMapRoutes.tsx, same paths and the same
// redirects. React redirects by rendering <Navigate>; here the redirects are
// `redirect` entries and the guard on the page route.
const routes: RouteRecordRaw[] = [
  { path: '/', redirect: `/maplibre/${DEFAULT_SAMPLE_PAGE}/en` },
  { path: '/camera-sync', redirect: '/camera-sync/en' },
  {
    path: '/camera-sync/:language',
    component: () => import('./pages/map/camerasync/CameraSyncPage.vue'),
    beforeEnter: to => (isSupportedLanguage(String(to.params.language)) ? true : '/camera-sync/en'),
  },
  { path: '/hello-map', redirect: '/hello-map/en' },
  {
    path: '/hello-map/:language',
    component: () => import('./pages/hellomap/HelloMapTutorialPage.vue'),
    beforeEnter: to => (isSupportedLanguage(String(to.params.language)) ? true : '/hello-map/en'),
  },
  { path: '/:provider', redirect: to => `/${String(to.params.provider)}/${DEFAULT_SAMPLE_PAGE}/en` },
  { path: '/:provider/:page', redirect: to => `/${String(to.params.provider)}/${String(to.params.page)}/en` },
  {
    path: '/:provider/:page/:language',
    // One record for every provider page: switching provider or page reuses
    // ProviderPageRoute, which swaps only the page component (as React does).
    component: ProviderPageRoute,
    beforeEnter: to => sampleRedirect(String(to.params.provider), String(to.params.page), String(to.params.language)) ?? true,
  },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// beforeEnter does not run again when only the params change (e.g. a page
// switch on the same record), so validate those too.
router.beforeEach((to, from) => {
  if (to.matched[0]?.path !== '/:provider/:page/:language' || to.matched[0] !== from.matched[0]) return true;
  return sampleRedirect(String(to.params.provider), String(to.params.page), String(to.params.language)) ?? true;
});
