<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { OpenLayersDesign, OpenLayersMapView, useOpenLayersMapViewState } from '@mapconductor/vue-for-openlayers';
import '@mapconductor/vue-for-openlayers/style.css';
import Demo from '../components/Demo.vue';

const state = useOpenLayersMapViewState({
  mapDesignType: OpenLayersDesign.OpenStreetMap,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
// Same as the React example's openLayersDesignOptions.
const designs = {
  OpenStreetMap: OpenLayersDesign.OpenStreetMap,
  None: OpenLayersDesign.None,
};
</script>

<template>
  <Demo title="OpenLayers" :map-view="OpenLayersMapView" :state="state" :designs="designs" />
</template>
