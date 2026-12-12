<script lang="ts">
import { MarkerTilingOptions, type MapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  GoogleMapDesign,
  GoogleMapView,
  GoogleMapView2D,
  useGoogleMapViewState,
  type GoogleMapViewStateInterface,
} from '@mapconductor/vue-for-googlemaps';

const googleApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

/** The state SingletonMaps creates once per id (2D and 3D each have one). */
export function createState(cameraPosition: MapCameraPosition): GoogleMapViewStateInterface {
  return useGoogleMapViewState({ apiKey: googleApiKey, mapDesignType: GoogleMapDesign.Normal, cameraPosition });
}

// Marker tiling is provider configuration, so it cannot vary per page without
// recreating the singleton map. Use one application-wide policy. The scale
// stops retain the post-office sample's large-marker behavior.
const SINGLETON_MARKER_TILING_OPTIONS: MarkerTilingOptions = {
  ...MarkerTilingOptions.Default,
  iconScaleCallback: (_state, zoom) => {
    if (zoom > 10) return 0.8;
    if (zoom > 5) return 0.5;
    return 0.2;
  },
};
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

// In the React example the two Google maps are written inline in SingletonMaps.tsx.
defineProps({
  state: { type: Object as PropType<GoogleMapViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
  use3D: { type: Boolean, required: true },
});
const hasGoogleKey = Boolean(googleApiKey && googleApiKey !== 'your_api_key_here');
</script>

<template>
  <div v-if="!hasGoogleKey" class="singleton-map-message">
    <h2>Google Maps API Key is Missing</h2>
    <p>To use the Google Maps provider, create an <code>.env</code> file in this example.</p>
    <pre>VITE_GOOGLE_MAPS_API_KEY=your_api_key_here</pre>
  </div>
  <GoogleMapView
    v-else-if="use3D"
    v-bind="singletonViewProps(content)"
    :state="state"
    map-id="DEMO_MAP_ID"
    version="alpha"
    :marker-tiling-options="SINGLETON_MARKER_TILING_OPTIONS"
  >
    <SingletonMapChildren :content="content" />
  </GoogleMapView>
  <GoogleMapView2D
    v-else
    v-bind="singletonViewProps(content)"
    :state="state"
    map-id="DEMO_MAP_ID"
    version="alpha"
    libraries="maps3d"
    :marker-tiling-options="SINGLETON_MARKER_TILING_OPTIONS"
  >
    <SingletonMapChildren :content="content" />
  </GoogleMapView2D>
</template>
