<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  MapTilerDesign,
  MapTilerMapView2D,
  setMapTilerWorkerUrl,
  useMapTilerViewState,
} from '@mapconductor/vue-for-maptiler';
import '@mapconductor/vue-for-maptiler/style.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import Demo from '../components/Demo.vue';

// MapTiler draws through MapLibre GL JS v6, which loads its worker from a URL.
// Unlike js-for-maplibre, js-for-maptiler does not find it on its own (the
// React example registers it in main.tsx); register it before the first map.
setMapTilerWorkerUrl(maplibreWorkerUrl);

// The API key goes into the state, as in react-for-maptiler.
const state = useMapTilerViewState({
  apiKey: import.meta.env.VITE_MAPTILER || '',
  mapDesignType: MapTilerDesign.Streets,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  Streets: MapTilerDesign.Streets,
  'Streets Dark': MapTilerDesign.StreetsDark,
  Basic: MapTilerDesign.Basic,
  Satellite: MapTilerDesign.Satellite,
  Toner: MapTilerDesign.Toner,
};
</script>

<template>
  <Demo title="MapTiler" :map-view="MapTilerMapView2D" :state="state" :designs="designs" />
</template>
