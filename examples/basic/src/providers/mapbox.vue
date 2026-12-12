<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  MapboxDesign,
  MapBoxMapView2D,
  useMapboxViewState,
  type MapboxMapDesignType,
} from '@mapconductor/vue-for-mapbox';
import '@mapconductor/vue-for-mapbox/style.css';
import Demo from '../components/Demo.vue';

// The token goes into the state, as in react-for-mapbox. The mapbox:// designs
// need it; the tile.openstreetmap.jp ones (OsmBright*) do not.
const accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || '';
const state = useMapboxViewState({
  accessToken,
  mapDesignType: accessToken ? MapboxDesign.Streets : MapboxDesign.OsmBrightJa,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
const designs: Record<string, MapboxMapDesignType> = accessToken
  ? {
      Streets: MapboxDesign.Streets,
      Dark: MapboxDesign.Dark,
      'Satellite Streets': MapboxDesign.SatelliteStreets,
      'OSM Bright (ja)': MapboxDesign.OsmBrightJa,
    }
  : {
      'OSM Bright (ja)': MapboxDesign.OsmBrightJa,
      'OSM Bright (en)': MapboxDesign.OsmBrightEn,
    };
</script>

<template>
  <Demo title="Mapbox" :map-view="MapBoxMapView2D" :state="state" :designs="designs" />
</template>
