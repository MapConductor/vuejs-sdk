<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import { AzureMapsDesign, AzureMapsMapView, useAzureMapsViewState, type AzureMapsViewStateInterface } from '@mapconductor/vue-for-azuremaps';
import '@mapconductor/vue-for-azuremaps/style.css';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): AzureMapsViewStateInterface {
  return useAzureMapsViewState({ subscriptionKey: import.meta.env.VITE_AZURE_MAPS_SUBSCRIOTION_KEY || '', mapDesignType: AzureMapsDesign.Road, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

defineProps({
  state: { type: Object as PropType<AzureMapsViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
});
</script>

<template>
  <AzureMapsMapView v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </AzureMapsMapView>
</template>
