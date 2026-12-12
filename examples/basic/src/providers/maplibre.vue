<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { MapLibreDesign, MapLibreMapView, useMapLibreViewState } from '@mapconductor/vue-for-maplibre';
import '@mapconductor/vue-for-maplibre/style.css';
import Demo from '../components/Demo.vue';

const state = useMapLibreViewState({
  mapDesignType: MapLibreDesign.OsmBrightJa,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  'OSM Bright (ja)': MapLibreDesign.OsmBrightJa,
  'OSM Bright (en)': MapLibreDesign.OsmBrightEn,
  'MapTiler Toner (ja)': MapLibreDesign.MapTilerTonerJa,
  'Demo tiles': MapLibreDesign.DemoTiles,
};
</script>

<template>
  <Demo title="MapLibre" :map-view="MapLibreMapView" :state="state" :designs="designs" />
</template>
