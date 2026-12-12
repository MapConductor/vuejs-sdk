// HERE Maps API for JavaScript is not bundled: @mapconductor/vue-for-here uses
// the `H` global that HERE's CDN scripts expose. The React example puts these
// tags in index.html; here they are added the first time a HERE map is needed,
// so other providers do not pay for them. Same version as the React example.
const HERE_JS = 'https://js.api.here.com/v3/3.2.13.0';

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`failed to load ${src}`));
    document.head.appendChild(el);
  });
}

let loading: Promise<void> | null = null;

export function loadHere(): Promise<void> {
  if (typeof H !== 'undefined') return Promise.resolve();
  loading ??= (async () => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${HERE_JS}/mapsjs-ui.css`;
    document.head.appendChild(css);
    // In order: each module extends the `H` the previous one created.
    for (const m of ['core', 'service', 'ui', 'mapevents']) {
      await loadScript(`${HERE_JS}/mapsjs-${m}.js`);
    }
  })();
  return loading;
}
