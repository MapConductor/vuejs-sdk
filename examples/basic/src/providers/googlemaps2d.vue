<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { GoogleMapDesign, GoogleMapView2D, useGoogleMapViewState } from '@mapconductor/vue-for-googlemaps';
import Demo from '../components/Demo.vue';

const state = useGoogleMapViewState({
  apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '',
  mapDesignType: GoogleMapDesign.Normal,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs = {
  Normal: GoogleMapDesign.Normal,
  Satellite: GoogleMapDesign.Satellite,
  Hybrid: GoogleMapDesign.Hybrid,
  Terrain: GoogleMapDesign.Terrain,
};
// Same as the React example: advanced markers need a map ID.
const viewProps = { mapId: 'DEMO_MAP_ID', version: 'alpha', libraries: 'maps3d' };
</script>

<template>
  <Demo
    title="Google Maps 2D"
    :map-view="GoogleMapView2D"
    :state="state"
    :designs="designs"
    :view-props="viewProps"
  />
</template>
