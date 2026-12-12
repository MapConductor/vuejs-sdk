import { createApp } from 'vue';

// Two apps in one entry:
// - `?provider=<id>`: the one-page provider demos (App.vue, src/providers/<id>.vue)
//   that scripts/smoke-*.mjs drive. Unchanged.
// - otherwise: the port of the React example app (SampleApp.vue, vue-router).
// Each loads its own global stylesheet, so they do not see each other's CSS.
async function start() {
  if (new URLSearchParams(location.search).has('provider')) {
    await import('./style.css');
    const { default: App } = await import('./App.vue');
    createApp(App).mount('#app');
    return;
  }
  await Promise.all([import('./index.css'), import('./app.css')]);
  const [{ default: SampleApp }, { router }] = await Promise.all([
    import('./SampleApp.vue'),
    import('./router'),
  ]);
  createApp(SampleApp).use(router).mount('#app');
}

void start();
