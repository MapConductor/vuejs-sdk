<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { MapTilerDesign, MapTilerMapView2D, setMapTilerWorkerUrl, useMapTilerViewState, type MapTilerViewStateInterface } from '@mapconductor/vue-for-maptiler';
import '@mapconductor/vue-for-maptiler/style.css';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

// MapTiler draws through MapLibre GL JS v6, which loads its worker from a URL;
// js-for-maptiler does not find it on its own (the React example registers it
// in main.tsx). Registered when this provider's chunk loads, before its map.
setMapTilerWorkerUrl(maplibreWorkerUrl);

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): MapTilerViewStateInterface {
  return useMapTilerViewState({ apiKey: import.meta.env.VITE_MAPTILER || '', mapDesignType: MapTilerDesign.Streets, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<MapTilerViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <div v-if="!state.apiKey" class="sample-map-placeholder" role="status">
    Add VITE_MAPTILER to examples/basic/.env to load the MapTiler map.
  </div>
  <MapTilerMapView2D v-else v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </MapTilerMapView2D>
</template>
