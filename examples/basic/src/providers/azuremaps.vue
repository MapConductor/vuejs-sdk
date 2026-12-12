<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { AzureMapsDesign, AzureMapsMapView, useAzureMapsViewState } from '@mapconductor/vue-for-azuremaps';
import '@mapconductor/vue-for-azuremaps/style.css';
import Demo from '../components/Demo.vue';

// The subscription key goes into the state, as in react-for-azuremaps (the
// variable name, typo included, is the one the React example's .env uses).
const state = useAzureMapsViewState({
  subscriptionKey: import.meta.env.VITE_AZURE_MAPS_SUBSCRIOTION_KEY || '',
  mapDesignType: AzureMapsDesign.Road,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  Road: AzureMapsDesign.Road,
  'Grayscale Dark': AzureMapsDesign.GrayscaleDark,
  Night: AzureMapsDesign.Night,
  'Satellite Road Labels': AzureMapsDesign.SatelliteRoadLabels,
};
</script>

<template>
  <Demo title="Azure Maps" :map-view="AzureMapsMapView" :state="state" :designs="designs" />
</template>
