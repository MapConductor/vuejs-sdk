<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { MapKitMapDesign, MapKitMapView, useMapKitViewState } from '@mapconductor/vue-for-mapkit';
import Demo from '../components/Demo.vue';

// The MapKit JS token goes into the state, as in react-for-mapkit. Tokens are
// usually bound to allowed origins.
const state = useMapKitViewState({
  token: import.meta.env.VITE_MAPKIT_TOKEN || '',
  mapDesignType: MapKitMapDesign.Standard,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  Standard: MapKitMapDesign.Standard,
  'Muted Standard': MapKitMapDesign.MutedStandard,
  Satellite: MapKitMapDesign.Satellite,
  Hybrid: MapKitMapDesign.Hybrid,
};
</script>

<template>
  <Demo title="Apple MapKit" :map-view="MapKitMapView" :state="state" :designs="designs" />
</template>
