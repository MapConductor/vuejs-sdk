<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { LongdoDesign, LongdoMapView2D, useLongdoViewState } from '@mapconductor/vue-for-longdo';
import Demo from '../components/Demo.vue';

// Longdo Map API3 loads its own MapLibre GL JS and CSS; nothing to import.
// The API key is read once, when the map is created.
const state = useLongdoViewState({
  apiKey: import.meta.env.VITE_LONGDO ?? '',
  mapDesignType: LongdoDesign.Normal,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  Normal: LongdoDesign.Normal,
  Gray: LongdoDesign.Gray,
  Dark: LongdoDesign.Dark,
  Osm: LongdoDesign.Osm,
};
</script>

<template>
  <Demo title="Longdo" :map-view="LongdoMapView2D" :state="state" :designs="designs" />
</template>
