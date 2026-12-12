<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { OpenLayersDesign, OpenLayersMapView, useOpenLayersMapViewState, type OpenLayersMapViewStateInterface } from '@mapconductor/vue-for-openlayers';
import '@mapconductor/vue-for-openlayers/style.css';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): OpenLayersMapViewStateInterface {
  return useOpenLayersMapViewState({ mapDesignType: OpenLayersDesign.OpenStreetMap, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<OpenLayersMapViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <OpenLayersMapView v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </OpenLayersMapView>
</template>
