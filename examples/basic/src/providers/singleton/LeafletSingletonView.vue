<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { LeafletDesign, LeafletMapView, useLeafletMapViewState, type LeafletMapViewStateInterface } from '@mapconductor/vue-for-leaflet';
import '@mapconductor/vue-for-leaflet/style.css';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): LeafletMapViewStateInterface {
  return useLeafletMapViewState({ mapDesignType: LeafletDesign.OpenStreetMap, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<LeafletMapViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <LeafletMapView v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </LeafletMapView>
</template>
