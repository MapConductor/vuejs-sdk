<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { MapKitMapDesign, MapKitMapView, useMapKitViewState, type MapKitViewStateInterface } from '@mapconductor/vue-for-mapkit';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): MapKitViewStateInterface {
  return useMapKitViewState({ token: import.meta.env.VITE_MAPKIT_TOKEN || '', mapDesignType: MapKitMapDesign.Standard, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<MapKitViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <MapKitMapView v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </MapKitMapView>
</template>
