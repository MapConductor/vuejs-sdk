<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { MapplsDesign, MapplsMapView2D, useMapplsViewState } from '@mapconductor/vue-for-mappls';
import Demo from '../components/Demo.vue';

// The API key goes into the state, as in react-for-mappls. Which tiles an
// account may use is set by its contract: Default / StandardDay work for every
// account; StandardNight / GreyDay are paid options and are left out on purpose.
const state = useMapplsViewState({
  apiKey: import.meta.env.VITE_MAPPLS_API_KEY || '',
  mapDesignType: MapplsDesign.Default,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  Default: MapplsDesign.Default,
  StandardDay: MapplsDesign.StandardDay,
};
</script>

<template>
  <Demo title="Mappls" :map-view="MapplsMapView2D" :state="state" :designs="designs" />
</template>
