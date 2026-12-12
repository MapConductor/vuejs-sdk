<script setup lang="ts">
import { onMounted, shallowRef } from 'vue';
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { HereMapDesign, HereMapView2D, useHereViewState } from '@mapconductor/vue-for-here';
import Demo from '../components/Demo.vue';

// HERE Maps API for JavaScript is not bundled: the page loads it from HERE's
// CDN (the React example does it in index.html) and @mapconductor/vue-for-here
// uses the `H` global it exposes. Loaded here so other provider pages do not
// pay for it.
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
async function loadHere(): Promise<void> {
  if (typeof H !== 'undefined') return;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = `${HERE_JS}/mapsjs-ui.css`;
  document.head.appendChild(css);
  // In order: each module extends the `H` the previous one created.
  for (const m of ['core', 'service', 'ui', 'mapevents']) {
    await loadScript(`${HERE_JS}/mapsjs-${m}.js`);
  }
}

const state = useHereViewState({
  mapDesignType: HereMapDesign.NormalDay,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  NormalDay: HereMapDesign.NormalDay,
  NormalNight: HereMapDesign.NormalNight,
  Satellite: HereMapDesign.Satellite,
  LiteDay: HereMapDesign.LiteDay,
};

// The platform carries the host page's own credentials; created once the
// script is in.
const viewProps = shallowRef<Record<string, unknown> | null>(null);
onMounted(async () => {
  await loadHere();
  viewProps.value = {
    platform: new H.service.Platform({ apikey: import.meta.env.VITE_HERE_API_KEY ?? '' }),
  };
});
</script>

<template>
  <Demo
    v-if="viewProps"
    title="HERE"
    :map-view="HereMapView2D"
    :state="state"
    :designs="designs"
    :view-props="viewProps"
  />
</template>
