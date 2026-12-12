<script lang="ts">
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  ArcGISDesign,
  ArcGISMapView,
  ArcGISMapView2D,
  useArcGISViewState,
  type ArcGISMapViewStateInterface,
} from '@mapconductor/vue-for-arcgis';

/** The state SingletonMaps creates once per id (2D and 3D each have one). */
export function createState(cameraPosition: MapCameraPosition): ArcGISMapViewStateInterface {
  return useArcGISViewState({ apiKey: import.meta.env.VITE_ARCGIS_API_KEY || '', mapDesignType: ArcGISDesign.Streets, cameraPosition });
}
</script>

<script setup lang="ts">
import type { PropType } from 'vue';
import { singletonViewProps, type SingletonMapContent } from './types';
import { SingletonMapChildren } from './SingletonMapChildren';

const props = defineProps({
  state: { type: Object as PropType<ArcGISMapViewStateInterface>, required: true },
  content: { type: Object as PropType<SingletonMapContent | null>, default: null },
  useSceneView: { type: Boolean, required: true },
});
const View = props.useSceneView ? ArcGISMapView : ArcGISMapView2D;
</script>

<template>
  <View v-bind="singletonViewProps(content)" :state="state">
    <SingletonMapChildren :content="content" />
  </View>
</template>
