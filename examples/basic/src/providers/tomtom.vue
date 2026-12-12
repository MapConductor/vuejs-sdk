<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { TomTomDesign, TomTomMapView2D, useTomTomViewState } from '@mapconductor/vue-for-tomtom';
import { setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import Demo from '../components/Demo.vue';

// The TomTom Orbis SDK draws through MapLibre GL JS v6, which loads its worker
// from a URL. react-for-tomtom has no setter of its own; the React example
// registers it for every MapLibre-based provider in main.tsx. Register it
// before the first map.
setWorkerUrl(maplibreWorkerUrl);

// The API key goes into the state, as in react-for-tomtom. No stylesheet:
// the TomTom SDK loads the MapLibre CSS from its CDN.
const state = useTomTomViewState({
  apiKey: import.meta.env.VITE_TOMTOM_API_KEY || '',
  mapDesignType: TomTomDesign.Standard,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  Standard: TomTomDesign.Standard,
  'Standard Dark': TomTomDesign.StandardDark,
  'Mono Light': TomTomDesign.MonoLight,
  Satellite: TomTomDesign.Satellite,
};
</script>

<template>
  <Demo title="TomTom" :map-view="TomTomMapView2D" :state="state" :designs="designs" />
</template>
