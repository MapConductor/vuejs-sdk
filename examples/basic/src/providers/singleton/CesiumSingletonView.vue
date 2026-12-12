<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { CesiumDesign, CesiumMapView, useCesiumMapViewState, type CesiumMapViewStateInterface } from '@mapconductor/vue-for-cesium';
import '@mapconductor/vue-for-cesium/style.css';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): CesiumMapViewStateInterface {
  return useCesiumMapViewState({ mapDesignType: CesiumDesign.Default, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<CesiumMapViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <CesiumMapView v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </CesiumMapView>
</template>
