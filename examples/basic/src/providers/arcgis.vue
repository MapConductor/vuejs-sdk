<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { ArcGISDesign, ArcGISMapView2D, useArcGISViewState } from '@mapconductor/vue-for-arcgis';
import Demo from '../components/Demo.vue';

const state = useArcGISViewState({
  apiKey: import.meta.env.VITE_ARCGIS_API_KEY || '',
  mapDesignType: ArcGISDesign.Streets,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
// A subset of the React example's arcgisDesignOptions.
const designs = {
  Streets: ArcGISDesign.Streets,
  Topographic: ArcGISDesign.Topographic,
  'Dark Gray': ArcGISDesign.DarkGray,
  OpenStreetMap: ArcGISDesign.OsmStandard,
};
</script>

<template>
  <Demo title="ArcGIS 2D" :map-view="ArcGISMapView2D" :state="state" :designs="designs" />
</template>
