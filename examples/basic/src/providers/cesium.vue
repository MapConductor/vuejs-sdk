<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { CesiumDesign, CesiumMapView, useCesiumMapViewState } from '@mapconductor/vue-for-cesium';
import '@mapconductor/vue-for-cesium/style.css';
import Demo from '../components/Demo.vue';

// Cesium needs its static files served at CESIUM_BASE_URL: see vite.cesium.ts.
const state = useCesiumMapViewState({
  mapDesignType: CesiumDesign.Default,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
// Same as the React example's cesiumDesignOptions.
const designs = {
  OpenStreetMap: CesiumDesign.Default,
  None: CesiumDesign.None,
};
</script>

<template>
  <Demo title="Cesium" :map-view="CesiumMapView" :state="state" :designs="designs" />
</template>
