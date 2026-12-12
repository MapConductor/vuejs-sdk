<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { LeafletDesign, LeafletMapView, useLeafletMapViewState } from '@mapconductor/vue-for-leaflet';
import '@mapconductor/vue-for-leaflet/style.css';
import Demo from '../components/Demo.vue';

const state = useLeafletMapViewState({
  mapDesignType: LeafletDesign.OpenStreetMap,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
// Same as the React example's leafletDesignOptions.
const gsiStandard = new LeafletDesign({
  id: 'gsi-standard',
  tileUrl: 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',
  tileOptions: { minZoom: 5, maxZoom: 18, tileSize: 256 },
  attributionRules: [
    { attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener noreferrer">地理院タイル</a>' },
  ],
});
const designs = {
  OpenStreetMap: LeafletDesign.OpenStreetMap,
  'GSI Standard': gsiStandard,
  None: LeafletDesign.None,
};
</script>

<template>
  <Demo title="Leaflet" :map-view="LeafletMapView" :state="state" :designs="designs" />
</template>
