<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  MapLibreDesign,
  MapLibreMapView,
  MapLibreMapView2D,
  useMapLibreViewState,
  type MapLibreViewStateInterface,
} from '@mapconductor/vue-for-maplibre';
import '@mapconductor/vue-for-maplibre/style.css';

/** The state SingletonMaps creates once, when this provider is first visited. */
export function createState(cameraPosition: MapCameraPosition): MapLibreViewStateInterface {
  return useMapLibreViewState({ mapDesignType: MapLibreDesign.OsmBrightJa, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

const props = defineProps({
  state: { type: Object as PropType<MapLibreViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
  useGlobe: { type: Boolean, required: true },
});
const MapView = props.useGlobe ? MapLibreMapView : MapLibreMapView2D;
</script>

<template>
  <MapView v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </MapView>
</template>
