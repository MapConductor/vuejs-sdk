<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { TomTomDesign, TomTomMapView2D, useTomTomViewState, type TomTomViewStateInterface } from '@mapconductor/vue-for-tomtom';
import { setWorkerUrl } from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';

// The TomTom SDK draws through MapLibre GL JS v6, which loads its worker from a
// URL; react-for-tomtom has no setter (the React example registers it in
// main.tsx). Registered when this provider's chunk loads, before its map. No
// stylesheet: the TomTom SDK loads the MapLibre CSS from its CDN.
setWorkerUrl(maplibreWorkerUrl);

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): TomTomViewStateInterface {
  return useTomTomViewState({ apiKey: import.meta.env.VITE_TOMTOM_API_KEY || '', mapDesignType: TomTomDesign.Standard, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<TomTomViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <div v-if="!state.apiKey" class="sample-map-placeholder" role="status">
    Add VITE_TOMTOM_API_KEY to examples/basic/.env to load the TomTom map.
  </div>
  <TomTomMapView2D v-else v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </TomTomMapView2D>
</template>
