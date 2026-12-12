<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { MapplsDesign, MapplsMapView2D, useMapplsViewState, type MapplsViewStateInterface } from '@mapconductor/vue-for-mappls';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): MapplsViewStateInterface {
  return useMapplsViewState({ apiKey: import.meta.env.VITE_MAPPLS_API_KEY || '', mapDesignType: MapplsDesign.Default, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<MapplsViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <div v-if="!state.apiKey" class="sample-map-placeholder" role="status">
    Add VITE_MAPPLS_API_KEY to examples/basic/.env to load the Mappls map.
  </div>
  <MapplsMapView2D v-else v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </MapplsMapView2D>
</template>
