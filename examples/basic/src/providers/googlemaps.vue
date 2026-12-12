<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { GoogleMapDesign, GoogleMapView, useGoogleMapViewState } from '@mapconductor/vue-for-googlemaps';
import Demo from '../components/Demo.vue';

// The 3D view (Map3DElement): only Normal, Satellite and Hybrid.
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
};
// Same as the React example: Map3DElement is on the alpha channel and needs a map ID.
const viewProps = { mapId: 'DEMO_MAP_ID', version: 'alpha' };
</script>

<template>
  <Demo
    title="Google Maps 3D"
    :map-view="GoogleMapView"
    :state="state"
    :designs="designs"
    :view-props="viewProps"
  />
</template>
