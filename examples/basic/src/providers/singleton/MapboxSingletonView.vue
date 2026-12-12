<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { MapboxDesign, MapBoxMapView2D, useMapboxViewState, type MapboxViewStateInterface } from '@mapconductor/vue-for-mapbox';
import '@mapconductor/vue-for-mapbox/style.css';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): MapboxViewStateInterface {
  return useMapboxViewState({ accessToken: import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || '', mapDesignType: MapboxDesign.Streets, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<MapboxViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <div v-if="!state.accessToken && state.mapDesignType.getValue().includes('mapbox://')" class="sample-map-placeholder" role="status">
    Add VITE_MAPBOX_ACCESS_TOKEN to examples/basic/.env, or choose a non-Mapbox style.
  </div>
  <MapBoxMapView2D v-else v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </MapBoxMapView2D>
</template>
